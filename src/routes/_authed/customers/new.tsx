import { Link, createFileRoute } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { z } from "zod";

import { Button } from "#/components/ui/button";
import { customerQueries } from "#/features/customers/api/queries";
import { CustomerForm } from "#/features/customers/components/customer-form";
import { cached } from "#/lib/query";

const prefill = z.string().trim().max(60).optional().catch(undefined);

export const Route = createFileRoute("/_authed/customers/new")({
	validateSearch: z.object({
		firstName: prefill,
		middleName: prefill,
		lastName: prefill,
		contact: prefill,
	}),
	loader: ({ context }) => context.queryClient.query(cached(customerQueries.formOptions())),
	head: () => ({ meta: [{ title: "New customer" }] }),
	component: NewCustomerPage,
});

function NewCustomerPage() {
	const search = Route.useSearch();

	return (
		<div className="grid gap-6">
			<div>
				<Button variant="ghost" size="sm" nativeButton={false} render={<Link to="/customers" />}>
					<ChevronLeft />
					Customers
				</Button>
				<h1 className="mt-2 text-2xl font-semibold tracking-tight">New customer</h1>
				<p className="text-sm text-muted-foreground">
					A customer ID is assigned when you save. You can start an order for them right after.
				</p>
			</div>

			<CustomerForm prefill={search} />
		</div>
	);
}
