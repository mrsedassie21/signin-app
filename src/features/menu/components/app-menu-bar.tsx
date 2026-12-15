import { cn } from "#/lib/utils";

import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
} from "#/components/ui/navigation-menu";
import { Button } from "#/components/ui/button";

import { containsUrl, useActiveMenuUrl } from "../hooks/use-active-menu-url";
import type { MenuNode } from "../types";
import { MenuIcon } from "./menu-icon";
import { MenuLink } from "./menu-link";

export function AppMenuBar({ nodes }: { nodes: Array<MenuNode> }) {
	const activeUrl = useActiveMenuUrl(nodes);

	return (
		<NavigationMenu>
			<NavigationMenuList>
				{nodes.map((node) => {
					const active = containsUrl(node, activeUrl);

					if (node.children.length === 0 && node.url) {
						return (
							<NavigationMenuItem key={node.id}>
								<Button
									variant={active ? "secondary" : "ghost"}
									nativeButton={false}
									render={<MenuLink url={node.url} aria-current={active ? "page" : undefined} />}
								>
									<MenuIcon name={node.icon} />
									{node.name}
								</Button>
							</NavigationMenuItem>
						);
					}

					return (
						<NavigationMenuItem key={node.id}>
							<NavigationMenuTrigger aria-current={active ? "true" : undefined}>
								<span className="flex items-center gap-2">
									<MenuIcon name={node.icon} className="size-4 text-muted-foreground" />
									{node.name}
								</span>
							</NavigationMenuTrigger>
							<NavigationMenuContent>
								<MenuPanel node={node} activeUrl={activeUrl} />
							</NavigationMenuContent>
						</NavigationMenuItem>
					);
				})}
			</NavigationMenuList>
		</NavigationMenu>
	);
}

function MenuPanel({ node, activeUrl }: { node: MenuNode; activeUrl: string | null }) {
	const links = node.children.filter((child) => child.children.length === 0);
	const groups = node.children.filter((child) => child.children.length > 0);
	const columns = groups.length + (links.length > 0 ? 1 : 0);

	return (
		<div className={cn("grid gap-2", columns > 1 ? "w-2xl grid-cols-2" : "w-sm")}>
			{links.length > 0 && (
				<ul className="grid content-start gap-0.5">
					{links.map((link) => (
						<PanelLink key={link.id} node={link} activeUrl={activeUrl} />
					))}
				</ul>
			)}
			{groups.map((group) => (
				<PanelGroup key={group.id} node={group} activeUrl={activeUrl} />
			))}
		</div>
	);
}

function PanelGroup({ node, activeUrl }: { node: MenuNode; activeUrl: string | null }) {
	return (
		<div className="grid content-start gap-0.5">
			<p className="flex items-center gap-2 px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground">
				<MenuIcon name={node.icon} className="size-3.5" />
				{node.name}
			</p>
			<ul className="grid gap-0.5">
				{node.url && <PanelLink node={{ ...node, children: [] }} activeUrl={activeUrl} />}
				{node.children.map((child) =>
					child.children.length > 0 ? (
						<li key={child.id} className="ml-3 border-l pl-2">
							<PanelGroup node={child} activeUrl={activeUrl} />
						</li>
					) : (
						<PanelLink key={child.id} node={child} activeUrl={activeUrl} />
					),
				)}
			</ul>
		</div>
	);
}

function PanelLink({ node, activeUrl }: { node: MenuNode; activeUrl: string | null }) {
	if (!node.url) return null;

	return (
		<li>
			<NavigationMenuLink active={node.url === activeUrl} render={<MenuLink url={node.url} />}>
				<span className="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background">
					<MenuIcon name={node.icon} className="size-4" />
				</span>
				<span className="grid gap-0.5">
					<span className="leading-snug font-medium">{node.name}</span>
					{node.description && (
						<span className="line-clamp-2 text-xs text-muted-foreground">{node.description}</span>
					)}
				</span>
			</NavigationMenuLink>
		</li>
	);
}
