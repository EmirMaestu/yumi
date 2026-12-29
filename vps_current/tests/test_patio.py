"""Sesiones guardadas en la base e ingreso con la cuenta Patio."""
import json
import sqlite3
import time
from urllib.parse import parse_qs, urlparse

import pytest
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from fastapi.testclient import TestClient

import patio
import web
import web_sessions
from tests.conftest import SCHEMA

ISSUER = "https://cuenta.example.com"


@pytest.fixture
def site(tmp_path, monkeypatch):
    path = tmp_path / "test.db"
    conn = sqlite3.connect(path)
    conn.executescript(SCHEMA)
    for uid, name in ((1, "ana"), (2, "beto")):
        conn.execute("INSERT INTO users(id, telegram_id, name, username, password_hash) VALUES (?,?,?,?,?)",
                     (uid, uid, name.title(), name, web.hash_password(f"clave-{name}")))
    web_sessions.init(conn); patio.init(conn); conn.close()
    monkeypatch.setattr(web, "DB_PATH", str(path))
    monkeypatch.setattr(web, "_RL_HITS", {})
    monkeypatch.setenv("PATIO_URL", ISSUER + "/")
    monkeypatch.setenv("PATIO_CLIENT_SECRET", "s" * 40)
    monkeypatch.setenv("PUBLIC_BASE_URL", "https://yumi.example.com")
    web.app.dependency_overrides.clear()
    return lambda: TestClient(web.app, base_url="https://yumi.example.com", follow_redirects=False)


def login(client, name="ana", password=None):
    return client.post("/login", json={"username": name, "password": password or f"clave-{name}"})


def signed_in(client):
    return client.get("/api/me").status_code == 200


def enter(client, monkeypatch, sub="p-1", sid="s-1", **claims):
    """Ida y vuelta a Patio; devuelve la respuesta del callback."""
    query = {k: v[0] for k, v in parse_qs(urlparse(client.get("/api/patio/login").headers["location"]).query).items()}

    def answer(request, timeout=10):
        payload = {"iss": ISSUER, "aud": "yumi", "exp": time.time() + 600, "nonce": query["nonce"], "sub": sub, "sid": sid,
                   "email": "ana@example.com", **claims}
        return {"id_token": f"{patio._b64(b'{}')}.{patio._b64(json.dumps(payload).encode())}.x"}
    monkeypatch.setattr(patio, "_fetch_json", answer)
    return client.get("/api/patio/callback", params={"code": "abc", "state": query["state"], "iss": ISSUER})


def test_la_sesion_vive_en_la_base_y_no_en_memoria(site):
    client = site()
    assert login(client, password="otra").status_code == 401
    assert login(client).status_code == 200
    assert signed_in(client)
    with web.db() as conn:
        row = conn.execute("SELECT * FROM web_sessions").fetchone()
        assert row["token_hash"] != client.cookies["session"]
        # Vencida, o de un usuario dado de baja, no sirve.
        assert web_sessions.user_for(conn, client.cookies["session"], now=time.time() + web_sessions.TTL_SECONDS + 1) is None
        conn.execute("UPDATE users SET active=0 WHERE id=1"); conn.commit()
    assert not signed_in(client)


def test_salir_y_cambiar_la_clave_cierran_la_sesion(site):
    client, other = site(), site()
    login(client); login(other)
    token = client.cookies["session"]
    client.get("/logout")
    client.cookies.set("session", token)
    assert not signed_in(client)
    assert signed_in(other)
    with web.db() as conn: web_sessions.delete_for_user(conn, 1)
    assert not signed_in(other)


def test_la_primera_vez_une_el_usuario_y_despues_entra_directo(site, monkeypatch):
    client = site()
    resp = enter(client, monkeypatch)
    assert resp.headers["location"] == "/app/login?patio=unir"
    assert not signed_in(client)
    assert client.get("/api/patio/estado").json() == {"enabled": True, "pending": "ana@example.com"}
    assert client.post("/api/patio/unir", json={"username": "ana", "password": "mal"}).status_code == 401
    assert client.post("/api/patio/unir", json={"username": "ana", "password": "clave-ana"}).status_code == 200
    assert signed_in(client)

    again = site()
    assert enter(again, monkeypatch).headers["location"] == "/app/"
    assert signed_in(again)


def test_una_persona_un_usuario(site, monkeypatch):
    first = site(); enter(first, monkeypatch)
    first.post("/api/patio/unir", json={"username": "ana", "password": "clave-ana"})
    second = site(); enter(second, monkeypatch, sub="p-2")
    assert second.post("/api/patio/unir", json={"username": "ana", "password": "clave-ana"}).status_code == 409
    assert not signed_in(second)


def test_rechaza_vueltas_ajenas(site, monkeypatch):
    client = site()
    assert enter(client, monkeypatch, nonce="otro").headers["location"] == "/app/login?patio=error"
    assert enter(client, monkeypatch, aud="notas").headers["location"] == "/app/login?patio=error"
    client.get("/api/patio/login")
    assert client.get("/api/patio/callback?code=abc&state=otro").headers["location"] == "/app/login?patio=vencido"
    assert client.post("/api/patio/unir", json={"username": "ana", "password": "clave-ana"}).status_code == 410
    # Una cookie del intento no sirve como cookie de «falta unir».
    client.get("/api/patio/login")
    tx = client.cookies.get("patio_tx")
    assert patio._open("s" * 40, "tx", tx) and patio._open("s" * 40, "pendiente", tx) is None


def test_apagado_no_cambia_nada(site, monkeypatch):
    monkeypatch.setenv("PATIO_CLIENT_SECRET", "")
    client = site()
    assert client.get("/api/patio/estado").json() == {"enabled": False, "pending": None}
    assert "Patio" not in client.get("/login").text
    assert client.get("/api/patio/login").headers["location"] == "/app/login?patio=error"
    assert client.post("/api/patio/salida").status_code == 404
    assert login(client).status_code == 200


def test_el_aviso_de_cierre_corta_solo_las_sesiones_de_patio(site, monkeypatch):
    own, linked, other = site(), site(), site()
    login(own)
    enter(linked, monkeypatch); linked.post("/api/patio/unir", json={"username": "ana", "password": "clave-ana"})
    enter(other, monkeypatch, sid="s-2")
    key = Ed25519PrivateKey.generate()
    jwk = {"kid": "k", "kty": "OKP", "crv": "Ed25519", "x": patio._b64(key.public_key().public_bytes_raw())}
    monkeypatch.setattr(patio, "_keys", {})
    monkeypatch.setattr(patio, "_fetch_json", lambda *a, **k: {"keys": [jwk]})

    def notify(signer=key, typ="logout+jwt", **claims):
        payload = {"iss": ISSUER, "aud": "yumi", "sub": "p-1", "iat": time.time(), "events": {patio.LOGOUT_EVENT: {}}, **claims}
        body = ".".join(patio._b64(json.dumps(p).encode()) for p in ({"alg": "EdDSA", "typ": typ, "kid": "k"}, payload))
        return site().post("/api/patio/salida", data={"logout_token": f"{body}.{patio._b64(signer.sign(body.encode()))}"}).status_code

    assert notify(signer=Ed25519PrivateKey.generate(), sid="s-1") == 400
    assert notify(sid="s-1", aud="notas") == 400
    assert notify(sid="s-1", iat=time.time() - 3600) == 400
    assert notify(sid="s-1", events={}) == 400
    assert notify(sid="s-1", typ="JWT") == 400
    assert site().post("/api/patio/salida", data={"logout_token": "basura"}).status_code == 400
    assert signed_in(linked)
    assert notify(sid="s-1") == 200
    assert not signed_in(linked) and signed_in(other) and signed_in(own)
    assert notify() == 200
    assert not signed_in(other) and signed_in(own)
