# smart-app-web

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

| Path                                    | Purpose                                                                     |
| --------------------------------------- | --------------------------------------------------------------------------- |
| `src/server/session.ts`                 | iron-session cookie config                                                  |
| `src/server/db.ts`                      | SQLite users table and queries                                              |
| `src/server/auth.ts`                    | Server functions: sign up, sign in, sign out, current user, session details |
| `src/routes/__root.tsx`                 | Loads the current user into router context on every navigation              |
| `src/routes/sign-in.tsx`, `sign-up.tsx` | Auth forms; redirect away if already signed in                              |
| `src/routes/_authed.tsx`                | Guard + layout for protected pages; redirects to `/sign-in?redirect=…`      |
| `src/routes/_authed/dashboard.tsx`      | Example protected page                                                      |

Route guards only control which screens people see. Each server function that returns private data checks the session itself (see `getSessionDetailsFn`).

## Release

GoReleaser compiles the app into one executable per platform. It runs lint, typecheck, the tests and the build first, and stops if any of them fail.

```sh
bun run release:local                  # one executable for this machine, in release/
goreleaser release --snapshot --clean  # every platform, nothing published
```

No GoReleaser or Bun on the machine? Run the same thing inside Docker. The files in `release/` still belong to you:

```sh
bun run release:docker                                    # every platform, nothing published
bun run release:docker build --snapshot --clean           # only the executables
```

Without Bun, run the command behind that script from `package.json` by hand.

To publish a GitHub release, push a version tag and run `goreleaser release --clean` with `GITHUB_TOKEN` set. The same run builds the Docker image for x64 and arm64 and pushes it to `ghcr.io/mrsedassie21/signin-app`, so run `docker login ghcr.io` first.

The executable holds the server and every page asset. Everything else comes from the folder you start it in:

- `SESSION_SECRET` is read from the environment or from a `.env` file in that folder. The program exits with a message if it is missing.
- The database is `data/app.db` in that folder. It is created with its starting data on the first run.
- It listens on `PORT`, or 3000 if unset.
- Set `APP_ENV=production` when it runs behind HTTPS. Without it the session cookie is not marked `Secure`.

## Docker

Both services read `.env`, so copy `.env.example` to `.env` and set `SESSION_SECRET` first.

```sh
docker compose --profile dev up --build      # dev server with hot reload
docker compose --profile prod up --build -d  # the compiled app
```

Both listen on port 3000. Set `APP_PORT` to use another one, for example `APP_PORT=8080 docker compose --profile prod up -d`.

- `dev` mounts the project, so edits reload in the browser. It runs as user 1000. If `id -u` prints something else, start it with `HOST_UID=$(id -u) HOST_GID=$(id -g)` in front so new files belong to you. It installs packages into the project's own `node_modules`.
- `prod` keeps its database in the `data` volume. `docker compose --profile prod down` keeps it, and adding `-v` deletes it.
- The released image runs the same way: `docker run -p 3000:3000 --env-file .env -v signin-data:/app/data ghcr.io/mrsedassie21/signin-app`.

## Before production

- Add rate limiting to `signInFn` / `signUpFn`
- Serve over HTTPS (the cookie is `Secure` when `APP_ENV=production`)
- Pick a deployment target from the TanStack Start hosting docs
