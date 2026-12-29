"""Ingreso con la cuenta Patio (OpenID Connect, código de autorización con PKCE).

Apagado mientras falten PATIO_URL o PATIO_CLIENT_SECRET. La primera vez, la persona escribe su usuario y contraseña de
Yumi y las dos cuentas quedan unidas (tabla patio_links); después entra solo con Patio.
"""
import base64
import hashlib
import hmac
import json
import os
import secrets
import time
import urllib.error
import urllib.parse
import urllib.request

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
from fastapi import APIRouter, Body, Cookie, HTTPException, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import JSONResponse, RedirectResponse, Response

import web_sessions

router = APIRouter(prefix="/api/patio")
CLIENT_ID = "yumi"
TX_COOKIE = "patio_tx"            # ata la vuelta al navegador que empezó el ingreso
PENDING_COOKIE = "patio_pendiente"  # quién entró a Patio y todavía no unió su usuario
COOKIE_PATH = "/api/patio"
TX_TTL = 15 * 60
LOGOUT_EVENT = "http://schemas.openid.net/event/backchannel-logout"


class PatioError(Exception):
    pass


def init(conn):
    conn.execute("""CREATE TABLE IF NOT EXISTS patio_links (
        patio_sub TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL UNIQUE,
        linked_at TEXT NOT NULL DEFAULT (datetime('now'))
    )""")
    conn.commit()


def config():
    """(emisor, secreto) o None si está apagado."""
    issuer = os.environ.get("PATIO_URL", "").strip().rstrip("/")
    secret = os.environ.get("PATIO_CLIENT_SECRET", "").strip()
    return (issuer, secret) if issuer and secret else None


def _base_url():
    return os.environ.get("PUBLIC_BASE_URL", "https://asistente.emir-maestu.site").rstrip("/")


def _b64(raw):
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode()


def _unb64(text):
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))


# ─── Cookies firmadas ─────────────────────────────────────────────────────
def _seal(secret, purpose, data, ttl):
    body = _b64(json.dumps({**data, "exp": int(time.time()) + ttl}).encode())
    return f"{body}.{_b64(hmac.new(secret.encode(), f'{purpose}.{body}'.encode(), hashlib.sha256).digest())}"


def _open(secret, purpose, value):
    """Contenido de una cookie de _seal, o None si está vencida, tocada o es de otro uso."""
    try:
        body, mac = (value or "").split(".")
        good = hmac.new(secret.encode(), f"{purpose}.{body}".encode(), hashlib.sha256).digest()
        if not hmac.compare_digest(_unb64(mac), good): return None
        data = json.loads(_unb64(body))
        return data if data["exp"] > time.time() else None
    except (ValueError, KeyError, TypeError):
        return None


def _set_cookie(resp, name, value, ttl):
    resp.set_cookie(name, value, max_age=ttl, path=COOKIE_PATH, httponly=True, samesite="lax", secure=True)


# ─── Tokens ───────────────────────────────────────────────────────────────
def _fetch_json(request, timeout=10):
    with urllib.request.urlopen(request, timeout=timeout) as res:
        return json.loads(res.read())


def _claims(token):
    try:
        header, payload, _ = token.split(".")
        return json.loads(_unb64(header)), json.loads(_unb64(payload))
    except (ValueError, AttributeError):
        raise PatioError("token mal formado")


def exchange_code(code, verifier, nonce):
    """Canjea el código. La firma del ID token no se revisa porque llega directo de Patio por TLS (OIDC Core §3.1.3.7)."""
    issuer, secret = config()
    request = urllib.request.Request(
        f"{issuer}/api/auth/oauth2/token", method="POST",
        data=urllib.parse.urlencode({"grant_type": "authorization_code", "code": code, "code_verifier": verifier,
                                     "redirect_uri": f"{_base_url()}/api/patio/callback"}).encode(),
        headers={"Authorization": "Basic " + base64.b64encode(f"{CLIENT_ID}:{urllib.parse.quote(secret, safe='')}".encode()).decode(),
                 "Content-Type": "application/x-www-form-urlencoded"})
    try:
        token = _fetch_json(request).get("id_token")
    except urllib.error.HTTPError as err:
        raise PatioError(f"Patio rechazó el canje ({err.code})")
    except (OSError, ValueError) as err:
        raise PatioError(f"Patio no respondió: {err}")
    _, claims = _claims(token)
    if claims.get("iss") != issuer or claims.get("aud") != CLIENT_ID or claims.get("nonce") != nonce:
        raise PatioError("ID token de otro emisor, otra app u otro ingreso")
    if not claims.get("sub") or claims.get("exp", 0) <= time.time():
        raise PatioError("ID token vencido o sin sub")
    return claims


_keys = {}  # kid -> clave pública de Patio


def _public_key(kid):
    if kid not in _keys:
        jwks = _fetch_json(f"{config()[0]}/api/auth/jwks")
        _keys.clear()
        for key in jwks.get("keys", []):
            if key.get("crv") == "Ed25519": _keys[key.get("kid")] = Ed25519PublicKey.from_public_bytes(_unb64(key["x"]))
    if kid not in _keys: raise PatioError("firmado con una clave que no es de Patio")
    return _keys[kid]


def verify_logout_token(token):
    """Aviso de cierre de sesión (OIDC Back-Channel Logout §2.6). Este llega de afuera: se revisa todo, firma incluida."""
    header, claims = _claims(token)
    if header.get("alg") != "EdDSA" or header.get("typ") != "logout+jwt": raise PatioError("no es un aviso de cierre")
    signed, _, signature = token.rpartition(".")
    try:
        _public_key(header.get("kid")).verify(_unb64(signature), signed.encode())
    except (InvalidSignature, ValueError):
        raise PatioError("firma inválida")
    now = time.time()
    if claims.get("iss") != config()[0] or claims.get("aud") != CLIENT_ID: raise PatioError("aviso para otra app")
    if not now - 300 <= claims.get("iat", 0) <= now + 60 or claims.get("exp", now + 1) <= now: raise PatioError("aviso vencido")
    if not isinstance((claims.get("events") or {}).get(LOGOUT_EVENT), dict) or "nonce" in claims: raise PatioError("no es un aviso de cierre")
    if not claims.get("sid") and not claims.get("sub"): raise PatioError("no dice qué sesión cerrar")
    return claims


# ─── Rutas ────────────────────────────────────────────────────────────────
def _to_login(**params):
    """Vuelve al ingreso de la app y borra la cookie del intento: es de un solo uso."""
    resp = RedirectResponse(f"/app/login?{urllib.parse.urlencode(params)}", status_code=303)
    resp.delete_cookie(TX_COOKIE, path=COOKIE_PATH)
    return resp


@router.get("/estado")
def status(patio_pendiente: str = Cookie(None)):
    """Qué muestra la pantalla de ingreso: si hay botón de Patio y si falta unir el usuario."""
    cfg = config()
    pending = _open(cfg[1], "pendiente", patio_pendiente) if cfg else None
    return JSONResponse({"enabled": bool(cfg), "pending": pending["email"] if pending else None}, headers={"Cache-Control": "no-store"})


@router.get("/login")
def start(otra: str = ""):
    cfg = config()
    if not cfg: return _to_login(patio="error")
    issuer, secret = cfg
    tx = {"state": secrets.token_urlsafe(24), "nonce": secrets.token_urlsafe(24), "verifier": secrets.token_urlsafe(48)}
    query = {"client_id": CLIENT_ID, "redirect_uri": f"{_base_url()}/api/patio/callback", "response_type": "code",
             "scope": "openid profile email", "state": tx["state"], "nonce": tx["nonce"], "code_challenge_method": "S256",
             "code_challenge": _b64(hashlib.sha256(tx["verifier"].encode()).digest())}
    if otra: query["prompt"] = "login"
    resp = RedirectResponse(f"{issuer}/api/auth/oauth2/authorize?{urllib.parse.urlencode(query)}", status_code=303)
    _set_cookie(resp, TX_COOKIE, _seal(secret, "tx", tx, TX_TTL), TX_TTL)
    resp.headers["Cache-Control"] = "no-store"
    return resp


@router.get("/callback")
def callback(request: Request, code: str = "", state: str = "", iss: str = "", patio_tx: str = Cookie(None)):
    import web
    cfg = config()
    if not cfg: return _to_login(patio="error")
    if web.rate_limit(f"patio:ip:{web._client_ip(request)}", 30, 900): return _to_login(patio="limite")
    tx = _open(cfg[1], "tx", patio_tx)
    if not tx or not hmac.compare_digest(state.encode(), tx["state"].encode()): return _to_login(patio="vencido")
    if not code or (iss and iss != cfg[0]): return _to_login(patio="error")
    try:
        claims = exchange_code(code, tx["verifier"], tx["nonce"])
    except PatioError as err:
        print(f"[patio] no se pudo completar el ingreso: {err}")
        return _to_login(patio="error")
    with web.db() as conn:
        user = conn.execute("SELECT u.id FROM patio_links l JOIN users u ON u.id=l.user_id WHERE l.patio_sub=? AND u.active=1",
                            (claims["sub"],)).fetchone()
        if user:
            resp = RedirectResponse("/app/", status_code=303)
            web.open_session(resp, conn, user["id"], claims.get("sid"))
            resp.delete_cookie(TX_COOKIE, path=COOKIE_PATH)
            return resp
    resp = _to_login(patio="unir")
    _set_cookie(resp, PENDING_COOKIE, _seal(cfg[1], "pendiente", {
        "sub": claims["sub"], "sid": claims.get("sid"), "email": claims.get("email") or ""}, TX_TTL), TX_TTL)
    return resp


@router.post("/unir")
def link(request: Request, body: dict = Body(...), patio_pendiente: str = Cookie(None)):
    """Une la cuenta Patio con el usuario de Yumi. Se hace una sola vez, con el usuario y la contraseña de siempre."""
    import web
    cfg = config()
    pending = _open(cfg[1], "pendiente", patio_pendiente) if cfg else None
    if not pending: raise HTTPException(410, "Pasó mucho tiempo. Entrá con Patio de nuevo.")
    user = web.check_credentials(request, body)
    with web.db() as conn:
        # INSERT OR IGNORE: si alguna de las dos ya estaba unida, no se toca y se avisa.
        conn.execute("INSERT OR IGNORE INTO patio_links(patio_sub, user_id) VALUES (?,?)", (pending["sub"], user["id"])); conn.commit()
        row = conn.execute("SELECT user_id FROM patio_links WHERE patio_sub=?", (pending["sub"],)).fetchone()
        if not row: raise HTTPException(409, "Ese usuario de Yumi ya está unido a otra cuenta Patio.")
        if row["user_id"] != user["id"]: raise HTTPException(409, "Tu cuenta Patio ya está unida a otro usuario de Yumi.")
        resp = JSONResponse({"ok": True, "name": user["name"]})
        web.open_session(resp, conn, user["id"], pending["sid"])
    resp.delete_cookie(PENDING_COOKIE, path=COOKIE_PATH)
    return resp


@router.post("/salida")
async def backchannel_logout(request: Request):
    """Patio avisa que se cerró una sesión: se cortan las que esa sesión abrió acá."""
    import web
    if not config(): return Response(status_code=404)
    if int(request.headers.get("content-length") or 0) > 10_000: return Response(status_code=413)
    token = urllib.parse.parse_qs((await request.body()).decode("utf-8", "replace")).get("logout_token", [""])[0]

    def close():
        claims = verify_logout_token(token)
        with web.db() as conn:
            if claims.get("sid"):
                conn.execute("DELETE FROM web_sessions WHERE patio_sid=?", (claims["sid"],))
            else:
                conn.execute("DELETE FROM web_sessions WHERE patio_sid IS NOT NULL AND user_id IN "
                             "(SELECT user_id FROM patio_links WHERE patio_sub=?)", (claims["sub"],))
            conn.commit()
    try:
        await run_in_threadpool(close)
    except (PatioError, OSError) as err:
        print(f"[patio] aviso de cierre rechazado: {err}")
        return Response(status_code=400, headers={"Cache-Control": "no-store"})
    return Response(status_code=200, headers={"Cache-Control": "no-store"})
