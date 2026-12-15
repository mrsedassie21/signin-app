import { useSuspenseQuery } from "@tanstack/react-query";
import { createColumnHelper } from "@tanstack/react-table";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

import { DataTable } from "#/components/data-table/data-table";
import type { DataTableFeatures } from "#/components/data-table/data-table-features";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#/components/ui/card";
import { broadbandQueries } from "#/features/broadband/api/queries";
import { CustomerCard } from "#/features/broadband/components/customer-card";
import { OrderActions } from "#/features/broadband/components/order-actions";
import { OrderProgress } from "#/features/broadband/components/order-progress";
import { OrderStatusBadge } from "#/features/broadband/components/order-status-badge";
import { formatDateTime, formatMoney, formatOrderNumber } from "#/features/broadband/lib/format";
import type { OrderItem } from "#/features/broadband/types";
import { cached } from "#/lib/query";

export const Route = createFileRoute("/_authed/broadband/orders/$orderId/")({
	loader: async ({ context, params }) => {
		const orderId = Number(params.orderId);
		if (!Number.isInteger(orderId) || orderId < 1) throw notFound();

		const order = await context.queryClient.query(cached(broadbandQueries.order(orderId)));

		if (!order) throw notFound();
	},
	head: ({ params }) => ({
		meta: [{ title: `Order ${formatOrderNumber(Number(params.orderId))}` }],
	}),
	component: OrderPage,
});

const column = createColumnHelper<DataTableFeatures, OrderItem>();

const itemColumns = column.columns([
	column.accessor("name", { header: "Item" }),
	column.accessor("quantity", {
		header: "Qty",
		cell: ({ getValue }) => <span className="tabular-nums">{getValue()}</span>,
	}),
	column.accessor("unitPrice", {
		header: "Unit price",
		cell: ({ getValue }) => <span className="tabular-nums">{formatMoney(getValue())}</span>,
	}),
	column.accessor("discount", {
		header: "Discount",
		cell: ({ getValue }) => (
			<span className="tabular-nums">{getValue() > 0 ? formatMoney(-getValue()) : "—"}</span>
		),
	}),
	column.accessor("subtotal", {
		header: () => <span className="block text-right">Amount</span>,
		cell: ({ getValue }) => (
			<span className="block text-right tabular-nums">{formatMoney(getValue())}</span>
		),
	}),
]);

function OrderPage() {
	const { orderId } = Route.useParams();
	const { data: order } = useSuspenseQuery(broadbandQueries.order(Number(orderId)));

	// The loader already checked, but the order can be gone by the next refetch.
	if (!order) throw notFound();

	return (
		<div className="grid gap-6">
			<div className="grid gap-2">
				<div className="print:hidden">
					<Button
						variant="ghost"
						size="sm"
						nativeButton={false}
						render={<Link to="/broadband" search={{ status: order.status }} />}
					>
						<ChevronLeft />
						Orders
					</Button>
				</div>
				<div className="flex flex-wrap items-start justify-between gap-4">
					<div className="grid gap-1">
						<div className="flex items-center gap-3">
							<h1 className="text-2xl font-semibold tracking-tight">
								Order {formatOrderNumber(order.id)}
							</h1>
							<OrderStatusBadge status={order.status} />
						</div>
						<p className="text-sm text-muted-foreground">
							Created <time suppressHydrationWarning>{formatDateTime(order.createdAt)}</time> by{" "}
							{order.sellerName}
						</p>
					</div>
					<OrderActions order={order} />
				</div>
			</div>

			<Card>
				<CardContent>
					<OrderProgress status={order.status} />
				</CardContent>
			</Card>

			<CustomerCard customer={order.customer} />

			<div className="grid items-start gap-6 lg:grid-cols-3">
				<Card>
					<CardHeader>
						<CardTitle>Service</CardTitle>
					</CardHeader>
					<CardContent>
						<dl className="grid gap-3 text-sm">
							<Detail label="Speed">{order.serviceName}</Detail>
							<Detail label="Plan">
								<span className="capitalize">{order.planType}</span> · {order.accountType}
							</Detail>
							<Detail label="Location">{order.location}</Detail>
							<Detail label="IP">
								{order.ipServiceName ?? "—"}
								{order.ipServicePrice > 0 && ` · ${formatMoney(order.ipServicePrice)}/mo`}
							</Detail>
							{order.paidAt && (
								<Detail label="Paid">
									<time suppressHydrationWarning>{formatDateTime(order.paidAt)}</time>
									{order.cashierName && ` · ${order.cashierName}`}
								</Detail>
							)}
							{order.account && (
								<Detail label="Account">
									{order.account.username}
									{order.account.expiresAt && (
										<>
											{" · expires "}
											<time suppressHydrationWarning>
												{formatDateTime(order.account.expiresAt)}
											</time>
										</>
									)}
								</Detail>
							)}
						</dl>
					</CardContent>
				</Card>

				<Card className="lg:col-span-2">
					<CardHeader>
						<CardTitle>Charges</CardTitle>
						<CardDescription>
							{order.status === "pending"
								? "Collect this amount at the cashier."
								: "What the customer was charged."}
						</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="grid gap-4">
							<DataTable columns={itemColumns} data={order.items} />
							<div className="flex items-baseline justify-end gap-4">
								<span className="text-sm text-muted-foreground">Total due</span>
								<span className="text-2xl font-semibold tabular-nums">
									{formatMoney(order.total)}
								</span>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div className="grid gap-0.5">
			<dt className="text-xs text-muted-foreground">{label}</dt>
			<dd>{children}</dd>
		</div>
	);
}
