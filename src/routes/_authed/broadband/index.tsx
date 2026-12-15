import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { z } from "zod";

import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { broadbandQueries } from "#/features/broadband/api/queries";
import { ORDER_STATUS_LABEL } from "#/features/broadband/components/order-status-badge";
import { OrdersTable } from "#/features/broadband/components/orders-table";
import type { OrderStatus } from "#/features/broadband/types";
import { cached } from "#/lib/query";

const TABS: Array<OrderStatus> = ["pending", "paid", "completed", "cancelled"];

export const Route = createFileRoute("/_authed/broadband/")({
	validateSearch: z.object({
		status: z.enum(["pending", "paid", "completed", "cancelled"]).optional(),
	}),
	loader: ({ context }) => context.queryClient.query(cached(broadbandQueries.orders())),
	head: () => ({ meta: [{ title: "Broadband orders" }] }),
	component: BroadbandOrdersPage,
});

function BroadbandOrdersPage() {
	const { status = "pending" } = Route.useSearch();
	const navigate = Route.useNavigate();
	const { data: orders } = useSuspenseQuery(broadbandQueries.orders());

	return (
		<div className="grid gap-6">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<h1 className="text-2xl font-semibold tracking-tight">Broadband orders</h1>
					<p className="text-sm text-muted-foreground">
						New Smart Broadband service, from order to payment to activation.
					</p>
				</div>
				<Button nativeButton={false} render={<Link to="/broadband/new" />}>
					<Plus />
					New order
				</Button>
			</div>

			<Tabs
				value={status}
				onValueChange={(value) => void navigate({ search: { status: value as OrderStatus } })}
			>
				<TabsList>
					{TABS.map((tab) => {
						const count = orders.filter((order) => order.status === tab).length;

						return (
							<TabsTrigger key={tab} value={tab}>
								{ORDER_STATUS_LABEL[tab]}
								{count > 0 && <Badge variant="secondary">{count}</Badge>}
							</TabsTrigger>
						);
					})}
				</TabsList>
				{TABS.map((tab) => (
					<TabsContent key={tab} value={tab}>
						<OrdersTable orders={orders.filter((order) => order.status === tab)} />
					</TabsContent>
				))}
			</Tabs>
		</div>
	);
}
