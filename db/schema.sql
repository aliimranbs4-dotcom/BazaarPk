CREATE TABLE IF NOT EXISTS users(
 id SERIAL PRIMARY KEY, name TEXT NOT NULL, username TEXT NOT NULL UNIQUE,
 email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL,
 role TEXT NOT NULL DEFAULT 'user' CHECK(role IN('user','super_admin','administrator','finance_manager','support_manager','moderator','verification_officer')),
 active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,
 user_id INT NOT NULL REFERENCES users ON DELETE CASCADE, expires_at TIMESTAMPTZ NOT NULL);
CREATE TABLE IF NOT EXISTS login_attempts(email TEXT NOT NULL, at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS login_attempts_idx ON login_attempts(email,at);
CREATE TABLE IF NOT EXISTS products(id SERIAL PRIMARY KEY, seller_id INT NOT NULL REFERENCES users,
 title TEXT NOT NULL, category TEXT NOT NULL, price_pkr BIGINT NOT NULL CHECK(price_pkr>0),
 city TEXT NOT NULL DEFAULT 'Lahore', status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN('pending','active','rejected','sold')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS products_list_idx ON products(status,created_at DESC);
CREATE TABLE IF NOT EXISTS audit_logs(id SERIAL PRIMARY KEY, actor_id INT REFERENCES users,
 action TEXT NOT NULL, detail TEXT NOT NULL, at TIMESTAMPTZ NOT NULL DEFAULT now());
