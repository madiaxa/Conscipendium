"""A small website with user accounts. Needs only Python 3.10 or newer."""
import hashlib, hmac, html, secrets, sqlite3, time
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs

DATABASE = 'accounts.db'
ADDRESS = 'http://localhost:8000'
WEEK = 7 * 24 * 3600

TABLES = """
CREATE TABLE IF NOT EXISTS users (
  id       INTEGER PRIMARY KEY,
  email    TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name     TEXT NOT NULL,
  salt     BLOB NOT NULL,
  password BLOB NOT NULL,
  created  INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token    BLOB PRIMARY KEY,
  user_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires  INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS failures (
  email    TEXT NOT NULL COLLATE NOCASE,
  happened INTEGER NOT NULL
);
"""

def connect():
    db = sqlite3.connect(DATABASE)
    db.row_factory = sqlite3.Row
    db.execute('PRAGMA foreign_keys = ON')
    return db

# Passwords. Only the salt and the slow hash are stored.
def stretch(password, salt):
    return hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=5)

def sign_up(db, email, name, password):
    email, name = email.strip(), name.strip()
    if '@' not in email or not name:
        return 'Enter an email address and a name.'
    if len(password) < 15:
        return 'Use at least 15 characters. A few random words work well.'
    salt = secrets.token_bytes(16)
    try:
        with db:
            db.execute('INSERT INTO users (email, name, salt, password, created)'
                       ' VALUES (?, ?, ?, ?, ?)',
                       (email, name, salt, stretch(password, salt), int(time.time())))
    except sqlite3.IntegrityError:
        return 'This address cannot be used.'

def check_password(db, email, password):
    email, now = email.strip(), int(time.time())
    recent = db.execute('SELECT COUNT(*) FROM failures WHERE email = ? AND happened > ?',
                        (email, now - 900)).fetchone()[0]
    if recent >= 5:
        return None
    user = db.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
    # Do the slow work for unknown addresses too, so the delay gives nothing away.
    found = stretch(password, user['salt'] if user else b'no such user')
    if user and hmac.compare_digest(found, user['password']):
        return user
    with db:
        db.execute('INSERT INTO failures VALUES (?, ?)', (email, now))

# Sessions. The browser keeps the token, the database keeps only its hash.
def fingerprint(token):
    return hashlib.sha256(token.encode()).digest()

def start_session(db, user_id):
    token = secrets.token_urlsafe(32)
    with db:
        db.execute('INSERT INTO sessions VALUES (?, ?, ?)',
                   (fingerprint(token), user_id, int(time.time()) + WEEK))
    return token

def session_user(db, token):
    return db.execute('SELECT users.* FROM sessions JOIN users ON users.id = sessions.user_id'
                      ' WHERE token = ? AND expires > ?',
                      (fingerprint(token), int(time.time()))).fetchone()

# Pages. Everything a visitor typed passes through html.escape.
def page(title, body):
    return ('<!doctype html><html lang="en"><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width"><title>' + title + '</title>'
            '<style>body{font:18px/1.6 sans-serif;max-width:26em;margin:3em auto;padding:0 1em}'
            'input{display:block;width:100%;font:inherit}button{font:inherit;margin:1em 0}</style>'
            '<h1>' + title + '</h1>' + body)

def form(action, button, *fields):
    inputs = ''.join(f'<label>{label}<input name="{name}" type="{kind}" required></label>'
                     for label, name, kind in fields)
    return f'<form method="post" action="{action}">{inputs}<button>{button}</button></form>'

EMAIL, NAME = ('Email', 'email', 'email'), ('Name', 'name', 'text')
PASSWORD = ('Password', 'password', 'password')

class Site(BaseHTTPRequestHandler):
    def token(self):
        cookie = SimpleCookie(self.headers.get('Cookie', '')).get('session')
        return cookie.value if cookie else ''

    def answer(self, status, body='', **headers):
        self.send_response(status)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        for name, value in headers.items():
            self.send_header(name.replace('_', '-'), value)
        self.end_headers()
        self.wfile.write(body.encode())

    def remember(self, token, seconds):
        # On a real site served over HTTPS, add "; Secure" to this line.
        return f'session={token}; Max-Age={seconds}; Path=/; HttpOnly; SameSite=Lax'

    def do_GET(self):
        db = connect()
        user = session_user(db, self.token())
        db.close()
        if self.path == '/' and user:
            hello = f'<p>Signed in as {html.escape(user["email"])}.</p>'
            self.answer(200, page('Hello, ' + html.escape(user['name']), hello
                        + form('/rename', 'Change name', NAME) + form('/logout', 'Sign out')
                        + form('/delete', 'Delete my account', PASSWORD)))
        elif self.path == '/':
            self.answer(200, page('Welcome', '<h2>Sign in</h2>'
                        + form('/login', 'Sign in', EMAIL, PASSWORD) + '<h2>New here?</h2>'
                        + form('/signup', 'Create account', EMAIL, NAME, PASSWORD)))
        else:
            self.answer(404, page('Not found', '<p><a href="/">Back to the start</a></p>'))

    def do_POST(self):
        size = int(self.headers.get('Content-Length') or 0)
        # Refuse forms sent from another website, and very large ones.
        if self.headers.get('Origin') != ADDRESS or size > 10_000:
            return self.answer(403, page('Refused', '<p>This form came from somewhere else.</p>'))
        sent = {k: v[0] for k, v in parse_qs(self.rfile.read(size).decode()).items()}
        email, name, password = (sent.get(k, '') for k in ('email', 'name', 'password'))
        db = connect()
        user, problem, headers = session_user(db, self.token()), None, {}
        if self.path == '/signup':
            problem = sign_up(db, email, name, password)
        if self.path in ('/signup', '/login') and not problem:
            user = check_password(db, email, password)
            if user:
                headers['Set_Cookie'] = self.remember(start_session(db, user['id']), WEEK)
            else:
                problem = 'Wrong address or password, or too many attempts. Try again later.'
        elif self.path == '/rename' and user and name.strip():
            with db:
                db.execute('UPDATE users SET name = ? WHERE id = ?', (name.strip(), user['id']))
        elif self.path == '/logout':
            with db:
                db.execute('DELETE FROM sessions WHERE token = ?', (fingerprint(self.token()),))
            headers['Set_Cookie'] = self.remember('', 0)
        elif self.path == '/delete' and user:
            if check_password(db, user['email'], password):
                with db:
                    db.execute('DELETE FROM users WHERE id = ?', (user['id'],))
                headers['Set_Cookie'] = self.remember('', 0)
            else:
                problem = 'That password is not correct.'
        db.close()
        if problem:
            self.answer(400, page('Please try again', f'<p>{problem}</p><p><a href="/">Back</a></p>'))
        else:
            self.answer(303, Location='/', **headers)

if __name__ == '__main__':
    with connect() as db:
        db.executescript(TABLES)
    print('Open', ADDRESS)
    ThreadingHTTPServer(('localhost', 8000), Site).serve_forever()
