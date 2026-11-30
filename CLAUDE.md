# signin-app

TanStack Start app with email and password sign-in. It runs on Bun only, because the server uses `bun:sqlite` and `Bun.password`.

## Commands

- `bun run dev` starts the app on port 3000
- `bun run build` builds for production
- `bun run typecheck` runs `tsc --noEmit`
- `bun run lint` runs Oxlint, then ESLint
- `bun run format` formats with Prettier
- `bun run check` checks formatting without writing

## Structure

```
src/
├── routes/          pages, file-based
├── components/      shared components, with shadcn in ui/
├── features/        one folder per feature
├── hooks/           shared hooks
├── lib/             shared helpers
└── server/          server functions, session and database
```

- Put feature code in `src/features/<name>/`, split into `api`, `components`, `hooks`, `lib` and `types`. Create only the folders the feature needs.
- Keep code used by more than one feature in `src/components`, `src/hooks` or `src/lib`.
- Put tests next to the code they test.

## Data fetching

TanStack Query is wired into the router in `src/router.tsx`, and `queryClient` is in the router context.

- Put query code in `src/features/<name>/api/`:
  - `keys.ts` holds every cache key for the feature
  - `queries.ts` holds reads, built with `queryOptions`
  - `mutations.ts` holds writes, as `useMutation` hooks
- Do not write a query inline in a component. Call `useQuery(userQueries.me())` or `useSuspenseQuery(...)` with options from `queries.ts`.
- Query functions call server functions from `src/server/`.
- Update the cache with keys from `keys.ts`, never with a hand-written array.
- `useSuspenseQuery` runs on the server during SSR. `useQuery` runs only in the browser.

## Rules

- After making changes, run `bun run lint` and fix all errors.
- Use Bun for installs and scripts, not npm or pnpm.
- Components in `src/components/ui/` are shadcn on Base UI. Add new ones with `bunx --bun shadcn@latest add <name>`.
- Do not edit `src/routeTree.gen.ts`. It is generated.
- For any table of data, use `DataTable` from `src/components/data-table/data-table.tsx`. Do not build a table by hand with the plain `Table` component. Define columns with `createColumnHelper<DataTableFeatures, Row>()`, and add new table features in `data-table-features.ts`.
