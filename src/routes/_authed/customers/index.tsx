import { noop, useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { UserPlus } from "lucide-react";
import { useState } from "react";

import { Button } from "#/components/ui/button";
import { customerQueries } from "#/features/customers/api/queries";
import { CustomerResults } from "#/features/customers/components/customer-results";
import { CustomerSearchForm } from "#/features/customers/components/customer-search-form";
import {
	customerSearchParams,
	hasCriteria,
	toSearchParams,
} from "#/features/customers/lib/search-schema";
import type { CustomerSearchParams } from "#/features/customers/lib/search-schema";
import { cached } from "#/lib/query";

export const Route = createFileRoute("/_authed/customers/")({
	validateSearch: (search) => {
		// The router reads ?phone=6611234 as a number, but every field is text.
		const text = Object.fromEntries(
			Object.entries(search).map(([key, value]) => [
				key,
				typeof value === "number" ? String(value) : value,
			]),
		);
		const parsed = customerSearchParams.safeParse(text);
		return parsed.success ? toSearchParams(parsed.data) : {};
	},
	loaderDeps: ({ search }) => search,
	loader: async ({ context: { queryClient }, deps, cause }) => {
		if (!hasCriteria(deps)) return;

		const options = customerQueries.search(deps);

		// While typing, show the page at once and let the query fill in the results.
		if (cause === "stay") {
			void queryClient.query(options).catch(noop);
			return;
		}

		await queryClient.query(cached(options));
	},
	head: () => ({ meta: [{ title: "Customers" }] }),
	component: CustomersPage,
});

const keyOf = (params: CustomerSearchParams) => JSON.stringify(toSearchParams(params));

function CustomersPage() {
	const search = Route.useSearch();
	const navigate = Route.useNavigate();
	const query = useQuery(customerQueries.search(search));

	// Remount the form only when the address changes from outside it, such as the
	// quick finder or a menu link, so typing is never interrupted.
	const current = keyOf(search);
	const [seen, setSeen] = useState(current);
	const [sent, setSent] = useState<Array<string>>([current]);
	const [formVersion, setFormVersion] = useState(0);

	if (current !== seen) {
		setSeen(current);
		if (!sent.includes(current)) setFormVersion((version) => version + 1);
	}

	function handleSearch(params: CustomerSearchParams) {
		const next = keyOf(params);
		if (next === current) return;

		setSent((previous) => [...previous.slice(-9), next]);
		void navigate({ search: toSearchParams(params), replace: true });
	}

	return (
		<div className="grid gap-6">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<h1 className="text-2xl font-semibold tracking-tight">Customers</h1>
					<p className="text-sm text-muted-foreground">
						Look up anyone by name, ID, phone or Dedint account. Results update as you type.
					</p>
				</div>
				<Button nativeButton={false} render={<Link to="/customers/new" />}>
					<UserPlus />
					New customer
				</Button>
			</div>

			<CustomerSearchForm
				key={formVersion}
				params={search}
				searching={query.isFetching}
				onSearch={handleSearch}
			/>

			<CustomerResults
				params={search}
				result={query.data}
				isPending={query.isPending && hasCriteria(search)}
				error={query.error}
			/>
		</div>
	);
}
