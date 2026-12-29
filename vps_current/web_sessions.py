"""Sesiones de la web, guardadas en la base: reiniciar el servicio no saca a nadie.

En la base va solo el hash del token; el token vive nada más que en la cookie.
"""
import hashlib
import secrets
import time

TTL_SECONDS = 30 * 24 * 3600


def init(conn):
    conn.execute("""CREATE TABLE IF NOT EXISTS web_sessions (
        token_hash TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        patio_sid TEXT,
        expires_at INTEGER NOT NULL
    )""")
    conn.execute("CREATE INDEX IF NOT EXISTS idx_web_sessions_user ON web_sessions(user_id)")
    conn.execute("CREATE INDEX IF NOT EXISTS idx_web_sessions_patio ON web_sessions(patio_sid)")
    conn.commit()


def _hash(token):
    return hashlib.sha256(token.encode()).hexdigest()


def create(conn, user_id, patio_sid=None, now=None):
    """Abre una sesión y devuelve su token. `patio_sid` es la sesión de la cuenta Patio que la abrió."""
    now = int(now or time.time())
    token = secrets.token_urlsafe(32)
    conn.execute("DELETE FROM web_sessions WHERE expires_at<=?", (now,))
    conn.execute("INSERT INTO web_sessions(token_hash, user_id, patio_sid, expires_at) VALUES (?,?,?,?)",
                 (_hash(token), user_id, patio_sid, now + TTL_SECONDS))
    conn.commit()
    return token


def user_for(conn, token, now=None):
    """Fila del usuario activo dueño de esa sesión, o None."""
    if not token: return None
    return conn.execute(
        "SELECT u.* FROM web_sessions s JOIN users u ON u.id=s.user_id "
        "WHERE s.token_hash=? AND s.expires_at>? AND u.active=1", (_hash(token), int(now or time.time()))).fetchone()


def delete(conn, token):
    if token:
        conn.execute("DELETE FROM web_sessions WHERE token_hash=?", (_hash(token),)); conn.commit()


def delete_for_user(conn, user_id):
    conn.execute("DELETE FROM web_sessions WHERE user_id=?", (user_id,)); conn.commit()
