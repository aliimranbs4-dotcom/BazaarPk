# BazarPk (foundation, not production ready)
Next.js, TypeScript, PostgreSQL, scrypt password hashing, database sessions, plain CSS.

## Run
1. Install Node 22.9+ and PostgreSQL; `createdb bazarpk`.
2. `cp .env.example .env` and fill it in.
3. `npm install`, `npm run setup` (creates tables and the one Super Administrator), `npm run dev`.

## Deploy
Push to GitHub (never commit .env). On a Node host such as Railway or Render: connect the repo, add PostgreSQL,
set the variables, build `npm install && npm run build`, start `npm run setup && npm start`.
After the first start, delete INITIAL_ADMIN_PASSWORD (setup skips creation once the admin exists).
Add your domain in the host's settings, then check the homepage, /login and /admin over HTTPS.

## Status
Implemented (see chat for what was tested): homepage, title/category search, login with attempt limit, sessions,
Super Admin setup, admin creation with password confirmation, audit log, basic stats.
Partial: roles (only Super Admin has extra rights), schema (users, sessions, products, logs only).

## Next, in order
1. 2FA, forced password change, admin suspend/reset, invitations, permissions
2. Registration, email verification, password reset
3. Seller KYC, product create/edit, images, approval, product page
4. Orders, buyer and seller dashboards
5. Auctions, chat, notifications, services
6. Payments, wallet, shipping, disputes (needs provider approval)
7. Policy pages, CMS, API docs, automated tests, backups, migrations
