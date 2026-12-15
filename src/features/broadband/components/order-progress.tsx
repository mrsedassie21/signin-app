import { CheckCircle2, Circle, XCircle } from "lucide-react";

import type { OrderStatus } from "../types";

const STEPS = [
	{ title: "Order created", hint: "By the CSR" },
	{ title: "Paid", hint: "At the cashier" },
	{ title: "Activated", hint: "Account created" },
];

const DONE: Record<OrderStatus, number> = {
	pending: 1,
	paid: 2,
	completed: 3,
	cancelled: 1,
};

export function OrderProgress({ status }: { status: OrderStatus }) {
	const done = DONE[status];

	return (
		<ol className="grid gap-4 sm:grid-cols-3">
			{STEPS.map((step, index) => {
				const isDone = index < done;
				const isCancelled = status === "cancelled" && index === done;

				return (
					<li key={step.title} className="flex items-start gap-3">
						{isDone ? (
							<CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
						) : isCancelled ? (
							<XCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
						) : (
							<Circle className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
						)}
						<div className="grid">
							<span className={isDone ? "text-sm font-medium" : "text-sm text-muted-foreground"}>
								{isCancelled ? "Cancelled" : step.title}
							</span>
							<span className="text-xs text-muted-foreground">
								{isCancelled ? "Order was closed" : step.hint}
							</span>
						</div>
					</li>
				);
			})}
		</ol>
	);
}
