import { ArrowDown, ArrowUp, ChevronRight, ExternalLink, EyeOff, Plus } from "lucide-react";

import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";

import { hasLink, isExternalUrl } from "../lib/tree";
import type { MenuNode } from "../types";
import { MenuIcon } from "./menu-icon";

type TreeProps = {
	nodes: Array<MenuNode>;
	collapsed: Set<number>;
	selectedId: number | null;
	busy: boolean;
	onToggle: (id: number) => void;
	onSelect: (id: number) => void;
	onAddInside: (parentId: number) => void;
	onMove: (id: number, direction: "up" | "down") => void;
};

export function MenuTree(props: TreeProps) {
	return (
		<ul aria-label="Menus" className="grid gap-0.5">
			{props.nodes.map((node, index) => (
				<TreeRow
					key={node.id}
					{...props}
					node={node}
					first={index === 0}
					last={index === props.nodes.length - 1}
				/>
			))}
		</ul>
	);
}

function TreeRow({
	node,
	first,
	last,
	...props
}: TreeProps & { node: MenuNode; first: boolean; last: boolean }) {
	const { collapsed, selectedId, busy, onToggle, onSelect, onAddInside, onMove } = props;
	const hasChildren = node.children.length > 0;
	const open = hasChildren && !collapsed.has(node.id);
	const selected = selectedId === node.id;

	return (
		<li>
			<div
				data-selected={selected}
				className="group flex items-center gap-1 rounded-lg pr-1 hover:bg-muted data-[selected=true]:bg-primary/10 data-[selected=true]:ring-1 data-[selected=true]:ring-primary/30"
			>
				{hasChildren ? (
					<Button
						variant="ghost"
						size="icon-xs"
						aria-label={open ? `Collapse ${node.name}` : `Expand ${node.name}`}
						aria-expanded={open}
						onClick={() => onToggle(node.id)}
					>
						<ChevronRight
							className={open ? "rotate-90 transition-transform" : "transition-transform"}
						/>
					</Button>
				) : (
					<span className="size-6 shrink-0" />
				)}

				<button
					type="button"
					aria-current={selected ? "true" : undefined}
					onClick={() => onSelect(node.id)}
					className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md py-1.5 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
				>
					<span className="flex size-7 shrink-0 items-center justify-center rounded-md border bg-background">
						<MenuIcon name={node.icon} className="size-3.5" />
					</span>
					<span className="truncate font-medium">{node.name}</span>
					{node.url && (
						<span className="hidden truncate font-mono text-xs text-muted-foreground sm:inline">
							{node.url}
						</span>
					)}
					<span className="ml-auto flex shrink-0 items-center gap-1">
						{node.url && isExternalUrl(node.url) && (
							<Badge variant="outline">
								<ExternalLink />
								External
							</Badge>
						)}
						{!node.visible && (
							<Badge variant="secondary">
								<EyeOff />
								Hidden
							</Badge>
						)}
						{node.visible && !hasLink(node) && <Badge variant="outline">Empty</Badge>}
						{hasChildren && (
							<span className="min-w-5 text-center text-xs text-muted-foreground tabular-nums">
								{node.children.length}
							</span>
						)}
					</span>
				</button>

				<span className="flex shrink-0 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 group-data-[selected=true]:opacity-100">
					<Button
						variant="ghost"
						size="icon-xs"
						title="Add an item inside"
						aria-label={`Add an item inside ${node.name}`}
						onClick={() => onAddInside(node.id)}
					>
						<Plus />
					</Button>
					<Button
						variant="ghost"
						size="icon-xs"
						title="Move up"
						aria-label={`Move ${node.name} up`}
						disabled={first || busy}
						onClick={() => onMove(node.id, "up")}
					>
						<ArrowUp />
					</Button>
					<Button
						variant="ghost"
						size="icon-xs"
						title="Move down"
						aria-label={`Move ${node.name} down`}
						disabled={last || busy}
						onClick={() => onMove(node.id, "down")}
					>
						<ArrowDown />
					</Button>
				</span>
			</div>

			{open && (
				<ul className="ml-3 grid gap-0.5 border-l py-0.5 pl-3">
					{node.children.map((child, index) => (
						<TreeRow
							key={child.id}
							{...props}
							node={child}
							first={index === 0}
							last={index === node.children.length - 1}
						/>
					))}
				</ul>
			)}
		</li>
	);
}
