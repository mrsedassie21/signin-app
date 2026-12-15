import { createColumnHelper } from "@tanstack/react-table";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Copy, Ellipsis, Router, SearchX, UserPlus, UserSearch } from "lucide-react";

import { DataTable } from "#/components/data-table/data-table";
import type { DataTableFeatures } from "#/components/data-table/data-table-features";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { Kbd } from "#/components/ui/kbd";
import { Skeleton } from "#/components/ui/skeleton";
import { toast } from "#/components/ui/toast";

import { customerTypeLabel, formatDate, formatPhone, initials } from "../lib/format";
import type { CustomerSearchParams } from "../lib/search-schema";
import { PERSON } from "../types";
import type { CustomerSearchResponse, CustomerSearchResult } from "../types";

const column = createColumnHelper<DataTableFeatures, CustomerSearchResult>();

const muted = (value: string | null) => value ?? <span className="text-muted-foreground">—</span>;

async function copyId(id: string) {
	await navigator.clipboard.writeText(id);
	toast.add({ title: `Copied ${id}`, type: "success" });
}

const columns = column.columns([
	column.accessor("fullName", {
		header: "Customer",
		cell: ({ row: { original: customer } }) => (
			<div className="flex items-center gap-3">
				<Avatar>
					<AvatarFallback>{initials(customer.fullName)}</AvatarFallback>
				</Avatar>
				<div className="grid gap-0.5">
					<div className="flex flex-wrap items-center gap-2">
						<Link
							to="/customers/$customerId"
							params={{ customerId: customer.id }}
							className="font-medium hover:underline"
						>
							{customer.fullName}
						</Link>
						{customer.type !== PERSON && (
							<Badge variant="outline">{customerTypeLabel(customer.type)}</Badge>
						)}
						{customer.blacklisted && <Badge variant="destructive">Blacklisted</Badge>}
					</div>
					<span className="font-mono text-xs text-muted-foreground">{customer.id}</span>
				</div>
			</div>
		),
	}),
	column.accessor("lines", {
		header: "Lines",
		cell: ({ getValue }) => <span className="tabular-nums">{getValue()}</span>,
	}),
	column.accessor("dateOfBirth", {
		header: "D.o.B.",
		cell: ({ getValue }) => muted(formatDate(getValue())),
	}),
	column.accessor("district", { header: "District", cell: ({ getValue }) => muted(getValue()) }),
	column.accessor("phone", {
		header: "Phone",
		cell: ({ getValue }) => <span className="tabular-nums">{muted(formatPhone(getValue()))}</span>,
	}),
	column.display({
		id: "actions",
		header: () => <span className="sr-only">Actions</span>,
		cell: ({ row: { original: customer } }) => (
			<div className="flex justify-end gap-1">
				<Button
					size="sm"
					variant="outline"
					nativeButton={false}
					render={<Link to="/customers/$customerId" params={{ customerId: customer.id }} />}
				>
					Open
					<ArrowRight />
				</Button>
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<Button size="icon-sm" variant="ghost" aria-label={`More for ${customer.fullName}`} />
						}
					>
						<Ellipsis />
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end">
						<DropdownMenuGroup>
							<DropdownMenuItem
								disabled={customer.blacklisted}
								render={<Link to="/broadband/new" search={{ customerId: customer.id }} />}
							>
								<Router />
								New broadband order
							</DropdownMenuItem>
							<DropdownMenuItem onClick={() => void copyId(customer.id)}>
								<Copy />
								Copy customer ID
							</DropdownMenuItem>
						</DropdownMenuGroup>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
		),
	}),
]);

export function CustomerResults({
	params,
	result,
	isPending,
	error,
}: {
	params: CustomerSearchParams;
	result: CustomerSearchResponse | undefined;
	isPending: boolean;
	error: Error | null;
}) {
	if (Object.keys(params).length === 0) return <StartSearching />;

	if (error && !result) {
		return (
			<div className="rounded-2xl border bg-background">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<SearchX />
						</EmptyMedia>
						<EmptyTitle>The search did not finish</EmptyTitle>
						<EmptyDescription>{error.message}</EmptyDescription>
					</EmptyHeader>
				</Empty>
			</div>
		);
	}

	if (isPending || !result) return <ResultsSkeleton />;

	if (result.customers.length === 0) return <NoResults params={params} />;

	const count = result.customers.length;

	return (
		<section aria-label="Search results" className="grid gap-3">
			<p className="text-sm text-muted-foreground">
				{result.truncated
					? `Showing the first ${count} customers. Add more detail to narrow the list.`
					: `${count} customer${count === 1 ? "" : "s"} found`}
			</p>
			<DataTable columns={columns} data={result.customers} />
		</section>
	);
}

function StartSearching() {
	return (
		<div className="rounded-2xl border border-dashed">
			<Empty>
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<UserSearch />
					</EmptyMedia>
					<EmptyTitle>Find a customer</EmptyTitle>
					<EmptyDescription>
						Type a name, a customer ID like C100234, a Smart number, a contact number or a Dedint
						account. Results appear as you type.
					</EmptyDescription>
				</EmptyHeader>
				<EmptyContent>
					<p className="text-sm text-muted-foreground">
						Press <Kbd>/</Kbd> to jump to the search box from anywhere on this page.
					</p>
				</EmptyContent>
			</Empty>
		</div>
	);
}

function NoResults({ params }: { params: CustomerSearchParams }) {
	const prefill = {
		firstName: params.firstName,
		middleName: params.middleName,
		lastName: params.lastName,
		contact: params.contact,
	};

	return (
		<div className="rounded-2xl border bg-background">
			<Empty>
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<SearchX />
					</EmptyMedia>
					<EmptyTitle>No customers found</EmptyTitle>
					<EmptyDescription>
						Nobody matches this search. Check the spelling, or search with fewer fields. If this is
						a new customer, add them now.
					</EmptyDescription>
				</EmptyHeader>
				<EmptyContent>
					<Button nativeButton={false} render={<Link to="/customers/new" search={prefill} />}>
						<UserPlus />
						Add a new customer
					</Button>
				</EmptyContent>
			</Empty>
		</div>
	);
}

function ResultsSkeleton() {
	return (
		<div className="grid gap-3" aria-busy="true" aria-label="Loading results">
			<Skeleton className="h-4 w-40" />
			<div className="grid gap-2 rounded-md border p-4">
				{[0, 1, 2, 3].map((row) => (
					<div key={row} className="flex items-center gap-3">
						<Skeleton className="size-8" />
						<Skeleton className="h-4 flex-1" />
						<Skeleton className="h-4 w-24" />
						<Skeleton className="h-4 w-20" />
					</div>
				))}
			</div>
		</div>
	);
}
