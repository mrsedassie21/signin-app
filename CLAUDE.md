# smart-app-web

TanStack Start app with email and password sign-in. It runs on Bun only, because the server uses `bun:sqlite` and `Bun.password`.

## Commands

- `bun run dev` starts the app on port 3000
- `bun run build` builds for production
- `bun run typecheck` runs `tsc --noEmit`
- `bun run lint` runs Oxlint, then ESLint
- `bun test` runs the tests
- `bun run release:local` builds one executable for this machine into `release/`, after lint, typecheck and tests pass
- `bun run release:docker` runs the whole snapshot release inside Docker, for a machine without GoReleaser
- `docker compose --profile dev up --build` runs the dev server in Docker, and `--profile prod` runs the compiled app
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

## Forms

Build every form with TanStack Form and the shadcn `Field` components. There is no shadcn `Form` component on Base UI.

- Create the form with `useForm` from `@tanstack/react-form`.
- Validate with a zod schema passed to `validators`, for example `validators: { onSubmit: schema }`.
- Wrap each input in `form.Field`, and lay it out with `Field`, `FieldLabel` and `FieldError` from `src/components/ui/field.tsx`.
- Wire the input with `field.state.value`, `field.handleBlur` and `field.handleChange`.
- A field is invalid when `field.state.meta.isTouched && !field.state.meta.isValid`. Then set `data-invalid` on `Field`, set `aria-invalid` on the input, and show `<FieldError errors={field.state.meta.errors} />`.
- Do not read values with `FormData` or track field errors with `useState`.
- The server function still validates the same input. Client validation does not replace it.
- Guide: https://ui.shadcn.com/docs/forms/tanstack-form

## Rules

- After making changes, run `bun run lint` and fix all errors and all warnings. A warning fails lint the same as an error. Never leave one, lower a rule to `warn`, or switch a rule off to get past it.
- Use Bun for installs and scripts, not npm or pnpm.
- Do not use the `any` type. Lint fails on it. Use `unknown` or a real type.
- Reading `list[0]` or `map[key]` gives `T | undefined`. Handle the missing case.
- Do not use `!` to tell TypeScript a value is there. Check it, or wrap a database row in `required` from `src/server/row.ts`.
- Do not pass an async function straight to `onClick` or `onSubmit`. Call it as `() => void run()`.
- Do not call anything marked deprecated. Use what its note points to.
- Leave an optional field out instead of setting it to `undefined`. A type that must accept both is written `field?: T | undefined`.
- Components in `src/components/ui/` are shadcn on Base UI. Add new ones with `bunx --bun shadcn@latest add <name>`. The new files are linted like the rest, so run `bun run format` and `bunx eslint --fix` on them after adding, then fix what is left by hand.
- Never change the `shadcn/*` rules or their `overrides` block in `.oxlintrc.json`, and never switch one off with an `oxlint-disable` comment. When one fails, fix the code:
  - To change how a component looks, add a variant or size in its file in `src/components/ui/`. Do not restyle it with `className` from outside. Layout classes such as `w-full` and `mt-4` are fine.
  - Use theme colours and the normal Tailwind scale, not raw colours or one-off values like `p-[13px]`.
  - If you think a rule is wrong for a case, stop and ask me.
- Do not edit `src/routeTree.gen.ts`. It is generated.
- For any dropdown, use `OptionSelect` from `src/components/option-select.tsx`. It wraps the shadcn `Select`. Do not use `NativeSelect` or a plain `<select>`. Pass the choices as `options`, and pass `placeholder` when the field can be left empty.
- For any date field, use `DatePicker` from `src/components/date-picker.tsx`. It opens the shadcn `Calendar` in a `Popover`. Do not use `<input type="date">`. The value is a `yyyy-MM-dd` string, and `min` and `max` limit the days that can be picked.
- For any table of data, use `DataTable` from `src/components/data-table/data-table.tsx`. Do not build a table by hand with the plain `Table` component. Define columns with `createColumnHelper<DataTableFeatures, Row>()`, and add new table features in `data-table-features.ts`.
