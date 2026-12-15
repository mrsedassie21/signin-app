import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute, notFound, useCanGoBack, useRouter } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

import { Button } from "#/components/ui/button";
import { customerQueries } from "#/features/customers/api/queries";
import { CustomerProfile } from "#/features/customers/components/customer-profile";
import { cached } from "#/lib/query";

export const Route = createFileRoute("/_authed/customers/$customerId")({
	loader: async ({ context, params }) => {
		const customer = await context.queryClient.query(
			cached(customerQueries.profile(params.customerId)),
		);

		if (!customer) throw notFound();

		return { name: customer.fullName };
	},
	head: ({ loaderData }) => ({ meta: [{ title: loaderData?.name ?? "Customer" }] }),
	component: CustomerPage,
});

function CustomerPage() {
	const { customerId } = Route.useParams();
	const { data: customer } = useSuspenseQuery(customerQueries.profile(customerId));
	const router = useRouter();
	const canGoBack = useCanGoBack();

	return (
		<div className="grid gap-4">
			<div>
				{canGoBack ? (
					<Button variant="ghost" size="sm" onClick={() => router.history.back()}>
						<ChevronLeft />
						Back
					</Button>
				) : (
					<Button variant="ghost" size="sm" nativeButton={false} render={<Link to="/customers" />}>
						<ChevronLeft />
						Customers
					</Button>
				)}
			</div>
			{customer && <CustomerProfile customer={customer} />}
		</div>
	);
}
