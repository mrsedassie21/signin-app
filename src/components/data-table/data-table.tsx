import { useTable } from "@tanstack/react-table";
import type { ColumnDef, ColumnFiltersState, RowData, SortingState } from "@tanstack/react-table";
import { useState } from "react";

import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";

import { features } from "./data-table-features";
import type { DataTableFeatures } from "./data-table-features";

type DataTableProps<TData extends RowData> = {
	columns: ColumnDef<DataTableFeatures, TData>[];
	data: TData[];
	filterColumn?: string;
	filterPlaceholder?: string;
};

export function DataTable<TData extends RowData>({
	columns,
	data,
	filterColumn,
	filterPlaceholder = "Filter...",
}: DataTableProps<TData>) {
	const [sorting, setSorting] = useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

	const table = useTable({
		features,
		data,
		columns,
		onSortingChange: setSorting,
		onColumnFiltersChange: setColumnFilters,
		state: { sorting, columnFilters },
	});

	const filtered = filterColumn ? table.getColumn(filterColumn) : undefined;
	const rows = table.getRowModel().rows;

	return (
		<div className="flex flex-col gap-4">
			{filtered && (
				<Input
					aria-label={filterPlaceholder}
					placeholder={filterPlaceholder}
					value={(filtered.getFilterValue() as string | undefined) ?? ""}
					onChange={(event) => filtered.setFilterValue(event.target.value)}
					className="max-w-sm"
				/>
			)}
			<div className="overflow-hidden rounded-md border">
				<Table>
					<TableHeader>
						{table.getHeaderGroups().map((headerGroup) => (
							<TableRow key={headerGroup.id}>
								{headerGroup.headers.map((header) => (
									<TableHead key={header.id}>
										{header.isPlaceholder ? null : <table.FlexRender header={header} />}
									</TableHead>
								))}
							</TableRow>
						))}
					</TableHeader>
					<TableBody>
						{rows.length ? (
							rows.map((row) => (
								<TableRow key={row.id}>
									{row.getVisibleCells().map((cell) => (
										<TableCell key={cell.id}>
											<table.FlexRender cell={cell} />
										</TableCell>
									))}
								</TableRow>
							))
						) : (
							<TableRow>
								<TableCell colSpan={columns.length} className="h-24 text-center">
									No results.
								</TableCell>
							</TableRow>
						)}
					</TableBody>
				</Table>
			</div>
			<div className="flex items-center justify-end gap-2">
				<Button
					variant="outline"
					size="sm"
					onClick={() => table.previousPage()}
					disabled={!table.getCanPreviousPage()}
				>
					Previous
				</Button>
				<Button
					variant="outline"
					size="sm"
					onClick={() => table.nextPage()}
					disabled={!table.getCanNextPage()}
				>
					Next
				</Button>
			</div>
		</div>
	);
}
