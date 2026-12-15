import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, Outlet, createFileRoute, redirect } from "@tanstack/react-router";

import smartIcon from "#/assets/smart-icon.png";
import { CommandMenu } from "#/components/command-menu";
import { ThemeToggle } from "#/components/theme-toggle";
import {
	SidebarInset,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarProvider,
	SidebarTrigger,
} from "#/components/ui/sidebar";
import { SidebarUserMenu, UserMenu } from "#/components/user-menu";
import { menuQueries } from "#/features/menu/api/queries";
import { AppMenuBar } from "#/features/menu/components/app-menu-bar";
import { AppSidebar } from "#/features/menu/components/app-sidebar";
import { MobileMenu } from "#/features/menu/components/mobile-menu";
import { buildTree, navigableTree } from "#/features/menu/lib/tree";
import type { MenuNode } from "#/features/menu/types";
import { useMenuLayout } from "#/hooks/use-menu-layout";
import { readLayoutPrefs } from "#/lib/menu-layout";
import type { User } from "#/server/db";

export const Route = createFileRoute("/_authed")({
	beforeLoad: ({ context, location }) => {
		if (!context.user) {
			throw redirect({ to: "/sign-in", search: { redirect: location.href } });
		}

		return { user: context.user, ...readLayoutPrefs() };
	},
	loader: ({ context }) => context.queryClient.ensureQueryData(menuQueries.items()),
	component: AuthedLayout,
});

type LayoutProps = { nodes: Array<MenuNode>; user: User };

function AuthedLayout() {
	const { user, sidebarOpen } = Route.useRouteContext();
	const { data: items } = useSuspenseQuery(menuQueries.items());
	const { menuLayout } = useMenuLayout();
	const nodes = navigableTree(buildTree(items));

	if (menuLayout === "left") {
		return <SidebarLayout nodes={nodes} user={user} defaultOpen={sidebarOpen} />;
	}

	return <TopLayout nodes={nodes} user={user} />;
}

function TopLayout({ nodes, user }: LayoutProps) {
	return (
		<div className="min-h-screen bg-muted/40">
			<header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur print:hidden">
				<div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
					<div className="lg:hidden">
						<MobileMenu nodes={nodes} />
					</div>
					<Link to="/dashboard" className="flex shrink-0 items-center gap-2 font-semibold">
						<img src={smartIcon} alt="Smart" className="size-7 rounded-lg" />
						<span className="hidden sm:inline">
							Smart <span className="text-muted-foreground">WebTool</span>
						</span>
					</Link>
					<div className="flex flex-1 justify-center">
						<CommandMenu nodes={nodes} />
					</div>
					<div className="flex items-center gap-1">
						<ThemeToggle />
						<UserMenu name={user.name} email={user.email} />
					</div>
				</div>
				<nav aria-label="Main" className="hidden border-t lg:block">
					<div className="mx-auto flex max-w-7xl items-center px-4 py-1 sm:px-6">
						<AppMenuBar nodes={nodes} />
					</div>
				</nav>
			</header>
			<main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
				<Outlet />
			</main>
		</div>
	);
}

function SidebarLayout({ nodes, user, defaultOpen }: LayoutProps & { defaultOpen: boolean }) {
	return (
		<SidebarProvider defaultOpen={defaultOpen}>
			<AppSidebar
				nodes={nodes}
				header={<SidebarBrand />}
				footer={<SidebarUserMenu name={user.name} email={user.email} />}
			/>
			<SidebarInset>
				<header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur print:hidden">
					<SidebarTrigger />
					<div className="flex flex-1 justify-center">
						<CommandMenu nodes={nodes} />
					</div>
					<ThemeToggle />
				</header>
				<div className="flex-1 bg-muted/40">
					<div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
						<Outlet />
					</div>
				</div>
			</SidebarInset>
		</SidebarProvider>
	);
}

function SidebarBrand() {
	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<SidebarMenuButton size="lg" render={<Link to="/dashboard" />}>
					<img src={smartIcon} alt="Smart" className="size-8 rounded-lg" />
					<span className="font-semibold">
						Smart <span className="text-muted-foreground">WebTool</span>
					</span>
				</SidebarMenuButton>
			</SidebarMenuItem>
		</SidebarMenu>
	);
}
