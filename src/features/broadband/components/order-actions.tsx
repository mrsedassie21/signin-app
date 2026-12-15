import { Link } from "@tanstack/react-router";
import { Banknote, Loader2, Power, Printer, XCircle } from "lucide-react";
import { useState } from "react";

import { FormError } from "#/components/form-error";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "#/components/ui/alert-dialog";
import { Button } from "#/components/ui/button";

import { useCancelOrder, usePayOrder } from "../api/mutations";
import { formatMoney, formatOrderNumber } from "../lib/format";
import type { OrderDetail } from "../types";

export function OrderActions({ order }: { order: OrderDetail }) {
	const pay = usePayOrder();
	const cancel = useCancelOrder();
	const [dialog, setDialog] = useState<"pay" | "cancel" | null>(null);

	const error = pay.error?.message ?? cancel.error?.message ?? null;

	function close() {
		setDialog(null);
	}

	return (
		<div className="grid gap-3 print:hidden">
			<div className="flex flex-wrap items-center justify-end gap-2">
				<Button variant="outline" onClick={() => window.print()}>
					<Printer />
					Print
				</Button>

				{order.status === "pending" && (
					<AlertDialog
						open={dialog === "cancel"}
						onOpenChange={(open) => setDialog(open ? "cancel" : null)}
					>
						<AlertDialogTrigger render={<Button variant="outline" />}>
							<XCircle />
							Cancel order
						</AlertDialogTrigger>
						<AlertDialogContent>
							<AlertDialogHeader>
								<AlertDialogTitle>Cancel order {formatOrderNumber(order.id)}?</AlertDialogTitle>
								<AlertDialogDescription>
									The order is closed and cannot be paid or activated. Start a new order if the
									customer changes their mind.
								</AlertDialogDescription>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AlertDialogCancel>Keep order</AlertDialogCancel>
								<AlertDialogAction
									variant="destructive"
									disabled={cancel.isPending}
									onClick={() => cancel.mutate(order.id, { onSettled: close })}
								>
									{cancel.isPending && <Loader2 className="animate-spin" />}
									Cancel order
								</AlertDialogAction>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>
				)}

				{order.status === "pending" && (
					<AlertDialog
						open={dialog === "pay"}
						onOpenChange={(open) => setDialog(open ? "pay" : null)}
					>
						<AlertDialogTrigger render={<Button />}>
							<Banknote />
							Take payment
						</AlertDialogTrigger>
						<AlertDialogContent>
							<AlertDialogHeader>
								<AlertDialogTitle>Collect {formatMoney(order.total)}?</AlertDialogTitle>
								<AlertDialogDescription>
									Confirm you received {formatMoney(order.total)} from {order.customerName}. The
									order then moves to activation.
								</AlertDialogDescription>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AlertDialogCancel>Not yet</AlertDialogCancel>
								<AlertDialogAction
									disabled={pay.isPending}
									onClick={() => pay.mutate(order.id, { onSettled: close })}
								>
									{pay.isPending && <Loader2 className="animate-spin" />}
									Payment received
								</AlertDialogAction>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>
				)}

				{order.status === "paid" && (
					<Button
						nativeButton={false}
						render={
							<Link
								to="/broadband/orders/$orderId/activate"
								params={{ orderId: String(order.id) }}
							/>
						}
					>
						<Power />
						Activate account
					</Button>
				)}
			</div>
			<FormError message={error} />
		</div>
	);
}
