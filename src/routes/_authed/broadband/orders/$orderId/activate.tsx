import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ChevronLeft, Info } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#/components/ui/card";
import { broadbandQueries } from "#/features/broadband/api/queries";
import { ActivateForm } from "#/features/broadband/components/activate-form";
import { CustomerCard } from "#/features/broadband/components/customer-card";
import { ORDER_STATUS_LABEL } from "#/features/broadband/components/order-status-badge";
import { formatOrderNumber } from "#/features/broadband/lib/format";
import { cached } from "#/lib/query";

export const Route = createFileRoute("/_authed/broadband/orders/$orderId/activate")({
	loader: async ({ context, params }) => {
		const orderId = Number(params.orderId);
		if (!Number.isInteger(orderId) || orderId < 1) throw notFound();

		const order = await context.queryClient.query(cached(broadbandQueries.order(orderId)));

		if (!order) throw notFound();
	},
	head: ({ params }) => ({
		meta: [{ title: `Activate order ${formatOrderNumber(Number(params.orderId))}` }],
	}),
	component: ActivatePage,
});

function ActivatePage() {
	const { orderId } = Route.useParams();
	const { data: order } = useSuspenseQuery(broadbandQueries.order(Number(orderId)));

	// The loader already checked, but the order can be gone by the next refetch.
	if (!order) throw notFound();

	return (
		<div className="grid gap-6">
			<div>
				<Button
					variant="ghost"
					size="sm"
					nativeButton={false}
					render={<Link to="/broadband/orders/$orderId" params={{ orderId: String(order.id) }} />}
				>
					<ChevronLeft />
					Order {formatOrderNumber(order.id)}
				</Button>
				<h1 className="mt-2 text-2xl font-semibold tracking-tight">Activate account</h1>
				<p className="text-sm text-muted-foreground">
					{order.serviceName} · <span className="capitalize">{order.planType}</span> ·{" "}
					{order.location}
				</p>
			</div>

			<CustomerCard customer={order.customer} />

			{order.status === "paid" ? (
				<Card>
					<CardHeader>
						<CardTitle>Account details</CardTitle>
						<CardDescription>
							Creating the account completes order {formatOrderNumber(order.id)}.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<ActivateForm order={order} />
					</CardContent>
				</Card>
			) : (
				<Alert>
					<Info />
					<AlertTitle>This order is {ORDER_STATUS_LABEL[order.status].toLowerCase()}</AlertTitle>
					<AlertDescription>
						{order.status === "pending"
							? "The customer must pay at the cashier before the account can be activated."
							: "There is nothing left to activate for this order."}
					</AlertDescription>
				</Alert>
			)}
		</div>
	);
}
