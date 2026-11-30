# signin-app

Email/password sign-in built with TanStack Start, running on Bun, styled with Tailwind v4 and shadcn/ui.

- **Sessions**: encrypted, `HttpOnly`, `SameSite=Lax` cookie via [iron-session](https://github.com/vvo/iron-session), 7-day TTL
- **Passwords**: `Bun.password` (argon2id)
- **Users**: SQLite through `bun:sqlite`, stored in `data/app.db` (created on first run)
- **Validation**: zod, on the server function boundary

## Run

```sh
cp .env.example .env          # then set SESSION_SECRET (openssl rand -base64 48)
bun install
bun --bun run dev             # http://localhost:3000
```

The app uses Bun-only APIs (`bun:sqlite`, `Bun.password`), so always run it with `bun --bun`.

## Layout

| Path | Purpose |
| --- | --- |
| `src/server/session.ts` | iron-session cookie config |
| `src/server/db.ts` | SQLite users table and queries |
| `src/server/auth.ts` | Server functions: sign up, sign in, sign out, current user, session details |
| `src/routes/__root.tsx` | Loads the current user into router context on every navigation |
| `src/routes/sign-in.tsx`, `sign-up.tsx` | Auth forms; redirect away if already signed in |
| `src/routes/_authed.tsx` | Guard + layout for protected pages; redirects to `/sign-in?redirect=…` |
| `src/routes/_authed/dashboard.tsx` | Example protected page |

Route guards only control which screens people see. Each server function that returns private data checks the session itself (see `getSessionDetailsFn`).

## Before production

- Add rate limiting to `signInFn` / `signUpFn`
- Serve over HTTPS (the cookie is `Secure` when `NODE_ENV=production`)
- Pick a deployment target from the TanStack Start hosting docs
