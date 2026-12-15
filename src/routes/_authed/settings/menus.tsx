import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronsDownUp, ChevronsUpDown, ListTree, Plus, Search } from "lucide-react";
import { useState } from "react";

import { FormError } from "#/components/form-error";
import { Button } from "#/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "#/components/ui/input-group";
import { useMoveMenuItem } from "#/features/menu/api/mutations";
import { menuQueries } from "#/features/menu/api/queries";
import { MenuItemEditor } from "#/features/menu/components/menu-item-editor";
import type { Selection } from "#/features/menu/components/menu-item-editor";
import { MenuTree } from "#/features/menu/components/menu-tree";
import { buildTree, filterTree, flattenTree, pathTo } from "#/features/menu/lib/tree";
import { ROOT_ID } from "#/features/menu/types";
import { cached } from "#/lib/query";

export const Route = createFileRoute("/_authed/settings/menus")({
	loader: ({ context }) => context.queryClient.query(cached(menuQueries.items())),
	head: () => ({ meta: [{ title: "Menu Manager" }] }),
	component: MenuManagerPage,
});

function MenuManagerPage() {
	const { data: items } = useSuspenseQuery(menuQueries.items());
	const moveItem = useMoveMenuItem();
	const [selection, setSelection] = useState<Selection | null>(null);
	const [collapsed, setCollapsed] = useState<Set<number>>(new Set());
	const [filter, setFilter] = useState("");

	const tree = buildTree(items);
	const shown = filterTree(tree, filter);
	const all = flattenTree(tree);
	const groups = all.filter(({ node }) => node.children.length > 0).map(({ node }) => node.id);

	const stats = [
		{ label: "Top-level menus", value: tree.length },
		{ label: "Pages", value: items.filter((item) => item.url).length },
		{ label: "Hidden", value: items.filter((item) => !item.visible).length },
		{
			label: "Levels deep",
			value: all.reduce((deepest, { depth }) => Math.max(deepest, depth + 1), 0),
		},
	];

	function expandTo(id: number) {
		const above = pathTo(items, id).map((item) => item.id);
		setCollapsed((current) => new Set([...current].filter((entry) => !above.includes(entry))));
	}

	function toggle(id: number) {
		setCollapsed((current) => {
			const next = new Set(current);
			if (!next.delete(id)) next.add(id);
			return next;
		});
	}

	function addInside(parentId: number) {
		if (parentId !== ROOT_ID) expandTo(parentId);
		setSelection({ mode: "create", parentId });
	}

	return (
		<div className="grid gap-6">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<h1 className="text-2xl font-semibold tracking-tight">Menu Manager</h1>
					<p className="text-sm text-muted-foreground">
						Every menu in the app as one tree. Changes show in the menu bar right away.
					</p>
				</div>
				<Button onClick={() => addInside(ROOT_ID)}>
					<Plus />
					New top-level menu
				</Button>
			</div>

			<dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
				{stats.map((stat) => (
					<div key={stat.label} className="rounded-xl border bg-background px-4 py-3">
						<dt className="text-xs text-muted-foreground">{stat.label}</dt>
						<dd className="text-2xl font-semibold tabular-nums">{stat.value}</dd>
					</div>
				))}
			</dl>

			<div className="grid items-start gap-6 lg:grid-cols-5">
				<Card className="lg:col-span-3">
					<CardHeader>
						<CardTitle>
							<span className="flex items-center gap-2">
								<ListTree className="size-4" />
								Menu tree
							</span>
						</CardTitle>
						<CardAction>
							<div className="flex items-center gap-1">
								<Button
									variant="ghost"
									size="sm"
									onClick={() => setCollapsed(new Set())}
									disabled={collapsed.size === 0}
								>
									<ChevronsUpDown />
									Expand all
								</Button>
								<Button
									variant="ghost"
									size="sm"
									onClick={() => setCollapsed(new Set(groups))}
									disabled={collapsed.size === groups.length}
								>
									<ChevronsDownUp />
									Collapse all
								</Button>
							</div>
						</CardAction>
					</CardHeader>
					<CardContent>
						<div className="grid gap-3">
							<InputGroup>
								<InputGroupAddon>
									<Search />
								</InputGroupAddon>
								<InputGroupInput
									type="search"
									aria-label="Filter menus"
									placeholder="Filter by name, link or description"
									value={filter}
									onChange={(event) => setFilter(event.target.value)}
								/>
							</InputGroup>
							<FormError message={moveItem.error?.message ?? null} />
							{shown.length === 0 ? (
								<p className="py-8 text-center text-sm text-muted-foreground">
									Nothing matches “{filter}”.
								</p>
							) : (
								<MenuTree
									nodes={shown}
									collapsed={filter ? new Set() : collapsed}
									selectedId={selection?.mode === "edit" ? selection.id : null}
									busy={moveItem.isPending}
									onToggle={toggle}
									onSelect={(id) => setSelection({ mode: "edit", id })}
									onAddInside={addInside}
									onMove={(id, direction) => moveItem.mutate({ id, direction })}
								/>
							)}
						</div>
					</CardContent>
				</Card>

				<div className="lg:sticky lg:top-8 lg:col-span-2">
					{selection ? (
						<MenuItemEditor
							key={JSON.stringify(selection)}
							selection={selection}
							items={items}
							tree={tree}
							onSaved={(id) => {
								expandTo(id);
								setSelection({ mode: "edit", id });
							}}
							onDeleted={() => setSelection(null)}
							onCancel={() => setSelection(null)}
						/>
					) : (
						<div className="rounded-2xl border border-dashed">
							<Empty>
								<EmptyHeader>
									<EmptyMedia variant="icon">
										<ListTree />
									</EmptyMedia>
									<EmptyTitle>Pick something to change</EmptyTitle>
									<EmptyDescription>
										Select an item in the tree to rename it, move it, change its link or hide it.
										Use + on any row to add an item inside it.
									</EmptyDescription>
								</EmptyHeader>
								<EmptyContent>
									<Button variant="outline" onClick={() => addInside(ROOT_ID)}>
										<Plus />
										New top-level menu
									</Button>
								</EmptyContent>
							</Empty>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
