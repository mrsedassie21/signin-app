import { Menu } from "lucide-react";
import { useState } from "react";

import { Button } from "#/components/ui/button";
import { ScrollArea } from "#/components/ui/scroll-area";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "#/components/ui/sheet";

import { useActiveMenuUrl } from "../hooks/use-active-menu-url";
import type { MenuNode } from "../types";
import { MenuIcon } from "./menu-icon";
import { MenuLink } from "./menu-link";

export function MobileMenu({ nodes }: { nodes: Array<MenuNode> }) {
	const [open, setOpen] = useState(false);
	const activeUrl = useActiveMenuUrl(nodes);

	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Open menu" />}>
				<Menu />
			</SheetTrigger>
			<SheetContent side="left">
				<SheetHeader>
					<SheetTitle>Menu</SheetTitle>
					<SheetDescription>Every page you can open.</SheetDescription>
				</SheetHeader>
				<ScrollArea className="min-h-0 flex-1">
					<nav className="grid gap-5 px-4 pb-6">
						{nodes.map((node) => (
							<MobileGroup
								key={node.id}
								node={node}
								activeUrl={activeUrl}
								onNavigate={() => setOpen(false)}
							/>
						))}
					</nav>
				</ScrollArea>
			</SheetContent>
		</Sheet>
	);
}

function MobileGroup({
	node,
	activeUrl,
	onNavigate,
}: {
	node: MenuNode;
	activeUrl: string | null;
	onNavigate: () => void;
}) {
	return (
		<div className="grid gap-1">
			<p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
				<MenuIcon name={node.icon} className="size-3.5" />
				{node.name}
			</p>
			<ul className="grid gap-0.5 border-l pl-3">
				{node.url && (
					<MobileLink node={node} active={node.url === activeUrl} onNavigate={onNavigate} />
				)}
				{node.children.map((child) =>
					child.children.length > 0 ? (
						<li key={child.id} className="py-1">
							<MobileGroup node={child} activeUrl={activeUrl} onNavigate={onNavigate} />
						</li>
					) : (
						<MobileLink
							key={child.id}
							node={child}
							active={child.url === activeUrl}
							onNavigate={onNavigate}
						/>
					),
				)}
			</ul>
		</div>
	);
}

function MobileLink({
	node,
	active,
	onNavigate,
}: {
	node: MenuNode;
	active: boolean;
	onNavigate: () => void;
}) {
	if (!node.url) return null;

	return (
		<li>
			<MenuLink
				url={node.url}
				onClick={onNavigate}
				aria-current={active ? "page" : undefined}
				className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-muted aria-[current=page]:bg-muted aria-[current=page]:font-medium"
			>
				<MenuIcon name={node.icon} className="size-4 text-muted-foreground" />
				{node.name}
			</MenuLink>
		</li>
	);
}
