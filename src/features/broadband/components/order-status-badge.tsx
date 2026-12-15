import { Badge } from "#/components/ui/badge";

import type { OrderStatus } from "../types";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
	pending: "Awaiting payment",
	paid: "Ready to activate",
	completed: "Active",
	cancelled: "Cancelled",
};

const VARIANT = {
	pending: "outline",
	paid: "default",
	completed: "secondary",
	cancelled: "destructive",
} as const;

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
	return <Badge variant={VARIANT[status]}>{ORDER_STATUS_LABEL[status]}</Badge>;
}
