# signin-app

TanStack Start app with email and password sign-in. It runs on Bun only, because the server uses `bun:sqlite` and `Bun.password`.

## Commands

- `bun run dev` starts the app on port 3000
- `bun run build` builds for production
- `bun run typecheck` runs `tsc --noEmit`
- `bun run lint` runs Oxlint, then ESLint
- `bun run format` formats with Prettier
- `bun run check` checks formatting without writing

## Rules

- After making changes, run `bun run lint` and fix all errors.
- Use Bun for installs and scripts, not npm or pnpm.
- Components in `src/components/ui/` are shadcn on Base UI. Add new ones with `bunx --bun shadcn@latest add <name>`.
- Do not edit `src/routeTree.gen.ts`. It is generated.
