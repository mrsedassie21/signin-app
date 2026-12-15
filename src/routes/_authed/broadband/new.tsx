import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Ban, ChevronLeft } from "lucide-react";
import { z } from "zod";

import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#/components/ui/card";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "#/components/ui/empty";
import { broadbandQueries } from "#/features/broadband/api/queries";
import { CustomerCard } from "#/features/broadband/components/customer-card";
import { CustomerPicker } from "#/features/broadband/components/customer-picker";
import { OrderForm } from "#/features/broadband/components/order-form";
import { cached } from "#/lib/query";

export const Route = createFileRoute("/_authed/broadband/new")({
	validateSearch: z.object({ customerId: z.string().trim().min(1).optional() }),
	loaderDeps: ({ search }) => ({ customerId: search.customerId }),
	loader: async ({ context: { queryClient }, deps }) => {
		if (!deps.customerId) {
			await queryClient.query(cached(broadbandQueries.customers()));
			return;
		}

		await Promise.all([
			queryClient.query(cached(broadbandQueries.customer(deps.customerId))),
			queryClient.query(cached(broadbandQueries.catalog())),
		]);
	},
	head: () => ({ meta: [{ title: "New broadband order" }] }),
	component: NewOrderPage,
});

function NewOrderPage() {
	const { customerId } = Route.useSearch();

	return (
		<div className="grid gap-6">
			<div>
				<Button variant="ghost" size="sm" nativeButton={false} render={<Link to="/broadband" />}>
					<ChevronLeft />
					Orders
				</Button>
				<h1 className="mt-2 text-2xl font-semibold tracking-tight">New broadband order</h1>
				<p className="text-sm text-muted-foreground">
					The customer pays at the cashier next, then the account is activated.
				</p>
			</div>

			{customerId ? <OrderForCustomer customerId={customerId} /> : <ChooseCustomer />}
		</div>
	);
}

function ChooseCustomer() {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Choose a customer</CardTitle>
				<CardDescription>Find the customer the service is for.</CardDescription>
			</CardHeader>
			<CardContent>
				<CustomerPicker />
			</CardContent>
		</Card>
	);
}

function OrderForCustomer({ customerId }: { customerId: string }) {
	const { data: customer } = useSuspenseQuery(broadbandQueries.customer(customerId));

	if (!customer) {
		return (
			<Empty>
				<EmptyHeader>
					<EmptyTitle>Customer not found</EmptyTitle>
					<EmptyDescription>No customer has the ID {customerId}.</EmptyDescription>
				</EmptyHeader>
				<EmptyContent>
					<Button nativeButton={false} render={<Link to="/broadband/new" />}>
						Choose a customer
					</Button>
				</EmptyContent>
			</Empty>
		);
	}

	return (
		<div className="grid gap-6">
			<CustomerCard customer={customer} changeable />
			{customer.blacklisted ? (
				<Alert variant="destructive">
					<Ban />
					<AlertTitle>This customer cannot order new service</AlertTitle>
					<AlertDescription>
						They are on the blacklist for non-payment. Clear the balance before starting an order.
					</AlertDescription>
				</Alert>
			) : (
				<OrderForm key={customer.id} customer={customer} />
			)}
		</div>
	);
}
