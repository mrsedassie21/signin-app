import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "#/components/ui/collapsible";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarMenuSub,
	SidebarMenuSubButton,
	SidebarMenuSubItem,
	SidebarRail,
} from "#/components/ui/sidebar";

import { containsUrl, useActiveMenuUrl } from "../hooks/use-active-menu-url";
import { listLinks } from "../lib/tree";
import type { MenuNode } from "../types";
import { MenuIcon } from "./menu-icon";
import { MenuLink } from "./menu-link";

export function AppSidebar({
	nodes,
	header,
	footer,
}: {
	nodes: Array<MenuNode>;
	header: ReactNode;
	footer: ReactNode;
}) {
	const activeUrl = useActiveMenuUrl(nodes);
	const pages = nodes.filter((node) => node.children.length === 0);
	const sections = nodes.filter((node) => node.children.length > 0);

	return (
		<Sidebar collapsible="icon">
			<SidebarHeader>{header}</SidebarHeader>
			<SidebarContent>
				{pages.length > 0 && (
					<SidebarGroup>
						<SidebarMenu>
							{pages.map((page) => (
								<SidebarPage key={page.id} node={page} activeUrl={activeUrl} />
							))}
						</SidebarMenu>
					</SidebarGroup>
				)}
				{sections.map((section) => (
					<SidebarGroup key={section.id}>
						<SidebarGroupLabel>{section.name}</SidebarGroupLabel>
						<SidebarMenu>
							{section.url && (
								<SidebarPage node={{ ...section, children: [] }} activeUrl={activeUrl} />
							)}
							{section.children.map((child) =>
								child.children.length > 0 ? (
									<SidebarBranch key={child.id} node={child} activeUrl={activeUrl} />
								) : (
									<SidebarPage key={child.id} node={child} activeUrl={activeUrl} />
								),
							)}
						</SidebarMenu>
					</SidebarGroup>
				))}
			</SidebarContent>
			<SidebarFooter>{footer}</SidebarFooter>
			<SidebarRail />
		</Sidebar>
	);
}

function SidebarPage({ node, activeUrl }: { node: MenuNode; activeUrl: string | null }) {
	if (!node.url) return null;

	return (
		<SidebarMenuItem>
			<SidebarMenuButton
				tooltip={node.name}
				isActive={node.url === activeUrl}
				render={<MenuLink url={node.url} />}
			>
				<MenuIcon name={node.icon} />
				<span>{node.name}</span>
			</SidebarMenuButton>
		</SidebarMenuItem>
	);
}

function SidebarBranch({ node, activeUrl }: { node: MenuNode; activeUrl: string | null }) {
	const active = containsUrl(node, activeUrl);

	return (
		<Collapsible defaultOpen={active} render={<SidebarMenuItem />}>
			<CollapsibleTrigger render={<SidebarMenuButton tooltip={node.name} isActive={active} />}>
				<MenuIcon name={node.icon} />
				<span>{node.name}</span>
				<ChevronRight className="ml-auto transition-transform group-data-panel-open/menu-button:rotate-90" />
			</CollapsibleTrigger>
			<CollapsibleContent>
				<SidebarMenuSub>
					{listLinks([node]).map(({ node: link }) => (
						<SidebarMenuSubItem key={link.id}>
							<SidebarMenuSubButton
								isActive={link.url === activeUrl}
								render={<MenuLink url={link.url!} />}
							>
								<span>{link.name}</span>
							</SidebarMenuSubButton>
						</SidebarMenuSubItem>
					))}
				</SidebarMenuSub>
			</CollapsibleContent>
		</Collapsible>
	);
}
