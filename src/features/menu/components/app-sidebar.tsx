import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

import { BrandMark, BrandName } from "#/components/brand";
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

const chevron =
	"ml-auto transition-transform group-data-[panel-open]/trigger:rotate-90 group-data-[collapsible=icon]:hidden";

/** The menu as a sidebar. Collapsed to icons, each group opens as a flyout. */
export function AppSidebar({ nodes }: { nodes: Array<MenuNode> }) {
	const activeUrl = useActiveMenuUrl(nodes);
	const { isMobile, state, setOpenMobile } = useSidebar();
	const iconsOnly = state === "collapsed" && !isMobile;
	const onNavigate = () => setOpenMobile(false);

	return (
		<Sidebar collapsible="icon">
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton
							size="lg"
							tooltip="Dashboard"
							render={<Link to="/dashboard" onClick={onNavigate} />}
						>
							<BrandMark />
							<BrandName />
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				<SidebarGroup>
					<SidebarGroupLabel>Menu</SidebarGroupLabel>
					<SidebarMenu>
						{nodes.map((node) => {
							if (node.children.length === 0 && node.url) {
								return (
									<SidebarMenuItem key={node.id}>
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

							return iconsOnly ? (
								<FlyoutGroup key={node.id} node={node} activeUrl={activeUrl} />
							) : (
								<TopGroup key={node.id} node={node} activeUrl={activeUrl} onNavigate={onNavigate} />
							);
						})}
					</SidebarMenu>
				</SidebarGroup>
			</SidebarContent>
			<SidebarRail />
		</Sidebar>
	);
}

function TopGroup({ node, activeUrl, onNavigate }: { node: MenuNode } & NavProps) {
	return (
		<Collapsible defaultOpen={containsUrl(node, activeUrl)} render={<SidebarMenuItem />}>
			<CollapsibleTrigger render={<SidebarMenuButton className="group/trigger" />}>
				<MenuIcon name={node.icon} />
				<span>{node.name}</span>
				<ChevronRight className={chevron} />
			</CollapsibleTrigger>
			<CollapsibleContent>
				<SubTree node={node} activeUrl={activeUrl} onNavigate={onNavigate} />
			</CollapsibleContent>
		</Collapsible>
	);
}

function SubTree({ node, activeUrl, onNavigate }: { node: MenuNode } & NavProps) {
	return (
		<SidebarMenuSub>
			{node.url && <SubLink node={node} activeUrl={activeUrl} onNavigate={onNavigate} />}
			{node.children.map((child) =>
				child.children.length > 0 ? (
					<Collapsible
						key={child.id}
						defaultOpen={containsUrl(child, activeUrl)}
						render={<SidebarMenuSubItem />}
					>
						<CollapsibleTrigger
							render={<SidebarMenuSubButton render={<button type="button" />} />}
							className="group/trigger w-full"
						>
							<MenuIcon name={child.icon} />
							<span>{child.name}</span>
							<ChevronRight className={chevron} />
						</CollapsibleTrigger>
						<CollapsibleContent>
							<SubTree node={child} activeUrl={activeUrl} onNavigate={onNavigate} />
						</CollapsibleContent>
					</Collapsible>
				) : (
					<SubLink key={child.id} node={child} activeUrl={activeUrl} onNavigate={onNavigate} />
				),
			)}
		</SidebarMenuSub>
	);
}

function SubLink({ node, activeUrl, onNavigate }: { node: MenuNode } & NavProps) {
	if (!node.url) return null;

	return (
		<SidebarMenuSubItem>
			<SidebarMenuSubButton
				isActive={node.url === activeUrl}
				render={<MenuLink url={node.url} onClick={onNavigate} />}
			>
				<MenuIcon name={node.icon} />
				<span>{node.name}</span>
			</SidebarMenuSubButton>
		</SidebarMenuSubItem>
	);
}

function FlyoutGroup({ node, activeUrl }: { node: MenuNode; activeUrl: string | null }) {
	const sections = new Map<string, ReturnType<typeof listLinks>>();

	for (const link of listLinks([node])) {
		const heading = link.trail.slice(1).join(" › ");
		sections.set(heading, [...(sections.get(heading) ?? []), link]);
	}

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
					</DropdownMenuGroup>
					{[...sections].map(([heading, links]) => (
						<DropdownMenuGroup key={heading}>
							{heading && <DropdownMenuLabel>{heading}</DropdownMenuLabel>}
							{links.map(({ node: link }) => (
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
					))}
				</DropdownMenuContent>
			</DropdownMenu>
		</SidebarMenuItem>
	);
}
