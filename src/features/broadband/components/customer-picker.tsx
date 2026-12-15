import { useSuspenseQuery } from "@tanstack/react-query";
import { createColumnHelper } from "@tanstack/react-table";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { DataTable } from "#/components/data-table/data-table";
import type { DataTableFeatures } from "#/components/data-table/data-table-features";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";

import { broadbandQueries } from "../api/queries";
import type { Customer } from "../types";

const column = createColumnHelper<DataTableFeatures, Customer>();

const columns = column.columns([
	column.accessor("fullName", {
		header: "Customer",
		filterFn: "includesString",
		cell: ({ row }) => (
			<div className="flex items-center gap-2">
				<span className="font-medium">{row.original.fullName}</span>
				{row.original.blacklisted && <Badge variant="destructive">Blacklisted</Badge>}
			</div>
		),
	}),
	column.accessor("id", { header: "Customer ID" }),
	column.accessor("dateOfBirth", {
		header: "Date of birth",
		cell: ({ getValue }) => getValue() ?? "—",
	}),
	column.accessor("phone", { header: "Phone", cell: ({ getValue }) => getValue() ?? "—" }),
	column.display({
		id: "select",
		header: () => <span className="sr-only">Select</span>,
		cell: ({ row }) => (
			<div className="flex justify-end">
				{row.original.blacklisted ? (
					<Button size="sm" variant="outline" disabled>
						Not eligible
					</Button>
				) : (
					<Button
						size="sm"
						variant="outline"
						nativeButton={false}
						render={<Link to="/broadband/new" search={{ customerId: row.original.id }} />}
					>
						Start order
						<ArrowRight />
					</Button>
				)}
			</div>
		),
	}),
]);

export function CustomerPicker() {
	const { data: customers } = useSuspenseQuery(broadbandQueries.customers());

	return (
		<DataTable
			columns={columns}
			data={customers}
			filterColumn="fullName"
			filterPlaceholder="Search customers by name…"
		/>
	);
}
