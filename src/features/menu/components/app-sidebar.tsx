import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "#/components/ui/collapsible";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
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
	useSidebar,
} from "#/components/ui/sidebar";

import { containsUrl, useActiveMenuUrl } from "../hooks/use-active-menu-url";
import { listLinks } from "../lib/tree";
import type { MenuNode } from "../types";
import { MenuIcon } from "./menu-icon";
import { MenuLink } from "./menu-link";

type NavProps = { activeUrl: string | null; onNavigate: () => void };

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
	const { isMobile, state, setOpenMobile } = useSidebar();
	const iconsOnly = state === "collapsed" && !isMobile;
	const nav = { activeUrl, onNavigate: () => setOpenMobile(false) };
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
								<SidebarPage key={page.id} node={page} {...nav} />
							))}
						</SidebarMenu>
					</SidebarGroup>
				)}
				{sections.map((section) => (
					<SidebarGroup key={section.id}>
						<SidebarGroupLabel>{section.name}</SidebarGroupLabel>
						<SidebarMenu>
							{section.url && <SidebarPage node={{ ...section, children: [] }} {...nav} />}
							{section.children.map((child) =>
								child.children.length === 0 ? (
									<SidebarPage key={child.id} node={child} {...nav} />
								) : iconsOnly ? (
									<SidebarFlyout key={child.id} node={child} activeUrl={activeUrl} />
								) : (
									<SidebarBranch key={child.id} node={child} {...nav} />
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

function SidebarPage({ node, activeUrl, onNavigate }: { node: MenuNode } & NavProps) {
	if (!node.url) return null;

	return (
		<SidebarMenuItem>
			<SidebarMenuButton
				tooltip={node.name}
				isActive={node.url === activeUrl}
				render={<MenuLink url={node.url} onClick={onNavigate} />}
			>
				<MenuIcon name={node.icon} />
				<span>{node.name}</span>
			</SidebarMenuButton>
		</SidebarMenuItem>
	);
}

function SidebarBranch({ node, activeUrl, onNavigate }: { node: MenuNode } & NavProps) {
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
								render={<MenuLink url={link.url!} onClick={onNavigate} />}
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

function SidebarFlyout({ node, activeUrl }: { node: MenuNode; activeUrl: string | null }) {
	return (
		<SidebarMenuItem>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<SidebarMenuButton isActive={containsUrl(node, activeUrl)} aria-label={node.name} />
					}
				>
					<MenuIcon name={node.icon} />
					<span>{node.name}</span>
				</DropdownMenuTrigger>
				<DropdownMenuContent side="right" align="start" className="w-60">
					<DropdownMenuGroup>
						<DropdownMenuLabel>{node.name}</DropdownMenuLabel>
						{listLinks([node]).map(({ node: link }) => (
							<DropdownMenuItem
								key={link.id}
								render={
									<MenuLink
										url={link.url!}
										aria-current={link.url === activeUrl ? "page" : undefined}
									/>
								}
							>
								<MenuIcon name={link.icon} />
								{link.name}
							</DropdownMenuItem>
						))}
					</DropdownMenuGroup>
				</DropdownMenuContent>
			</DropdownMenu>
		</SidebarMenuItem>
	);
}
