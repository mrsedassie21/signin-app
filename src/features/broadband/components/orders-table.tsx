import { createColumnHelper } from "@tanstack/react-table";
import { Link } from "@tanstack/react-router";

import { DataTable } from "#/components/data-table/data-table";
import type { DataTableFeatures } from "#/components/data-table/data-table-features";
import { Button } from "#/components/ui/button";

import { formatDateTime, formatMoney, formatOrderNumber } from "../lib/format";
import type { OrderSummary } from "../types";
import { OrderStatusBadge } from "./order-status-badge";

const column = createColumnHelper<DataTableFeatures, OrderSummary>();

const NEXT_STEP: Partial<Record<OrderSummary["status"], string>> = {
	pending: "Take payment",
	paid: "Activate",
};

const columns = column.columns([
	column.accessor("id", {
		header: "Order",
		cell: ({ getValue }) => (
			<Link
				to="/broadband/orders/$orderId"
				params={{ orderId: String(getValue()) }}
				className="font-medium underline-offset-4 hover:underline"
			>
				{formatOrderNumber(getValue())}
			</Link>
		),
	}),
	column.accessor("customerName", {
		header: "Customer",
		filterFn: "includesString",
		cell: ({ row }) => (
			<div className="grid">
				<span>{row.original.customerName}</span>
				<span className="text-xs text-muted-foreground">{row.original.customerId}</span>
			</div>
		),
	}),
	column.accessor("serviceName", {
		header: "Service",
		cell: ({ row }) => (
			<div className="grid">
				<span>{row.original.serviceName}</span>
				<span className="text-xs text-muted-foreground capitalize">{row.original.planType}</span>
			</div>
		),
	}),
	column.accessor("total", {
		header: "Due",
		cell: ({ getValue }) => <span className="tabular-nums">{formatMoney(getValue())}</span>,
	}),
	column.accessor("status", {
		header: "Status",
		cell: ({ getValue }) => <OrderStatusBadge status={getValue()} />,
	}),
	column.accessor("createdAt", {
		header: "Created",
		cell: ({ row }) => (
			<div className="grid">
				<time suppressHydrationWarning>{formatDateTime(row.original.createdAt)}</time>
				<span className="text-xs text-muted-foreground">by {row.original.sellerName}</span>
			</div>
		),
	}),
	column.display({
		id: "next",
		header: () => <span className="sr-only">Next step</span>,
		cell: ({ row }) => {
			const label = NEXT_STEP[row.original.status];
			const orderId = String(row.original.id);

			return (
				<div className="flex justify-end">
					{row.original.status === "paid" ? (
						<Button
							size="sm"
							nativeButton={false}
							render={<Link to="/broadband/orders/$orderId/activate" params={{ orderId }} />}
						>
							{label}
						</Button>
					) : (
						<Button
							size="sm"
							variant={label ? "default" : "ghost"}
							nativeButton={false}
							render={<Link to="/broadband/orders/$orderId" params={{ orderId }} />}
						>
							{label ?? "View"}
						</Button>
					)}
				</div>
			);
		},
	}),
]);

export function OrdersTable({ orders }: { orders: Array<OrderSummary> }) {
	return (
		<DataTable
			columns={columns}
			data={orders}
			filterColumn="customerName"
			filterPlaceholder="Search by customer…"
		/>
	);
}
