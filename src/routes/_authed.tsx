import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, Outlet, createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { LogOut, Settings } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";

import { BrandMark, BrandName } from "#/components/brand";
import { CommandMenu } from "#/components/command-menu";
import { ThemeToggle } from "#/components/theme-toggle";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { Separator } from "#/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "#/components/ui/sidebar";
import { initials } from "#/features/customers/lib/format";
import { menuQueries } from "#/features/menu/api/queries";
import { AppMenuBar } from "#/features/menu/components/app-menu-bar";
import { AppSidebar } from "#/features/menu/components/app-sidebar";
import { MobileMenu } from "#/features/menu/components/mobile-menu";
import { buildTree, navigableTree } from "#/features/menu/lib/tree";
import type { MenuNode } from "#/features/menu/types";
import { useUpdateSettings } from "#/features/settings/api/mutations";
import { settingsQueries } from "#/features/settings/api/queries";
import { useSyncTheme } from "#/features/settings/hooks/use-sync-theme";
import { signOutFn } from "#/server/auth";

export const Route = createFileRoute("/_authed")({
	beforeLoad: ({ context, location }) => {
		if (!context.user) {
			throw redirect({ to: "/sign-in", search: { redirect: location.href } });
		}

		return { user: context.user };
	},
	loader: ({ context }) =>
		Promise.all([
			context.queryClient.ensureQueryData(menuQueries.items()),
			context.queryClient.ensureQueryData(settingsQueries.user(context.user.id)),
		]),
	component: AuthedLayout,
});

type LayoutProps = { nodes: Array<MenuNode>; actions: ReactNode };

function AuthedLayout() {
	const { user } = Route.useRouteContext();
	const { data: items } = useSuspenseQuery(menuQueries.items());
	const { data: settings } = useSuspenseQuery(settingsQueries.user(user.id));
	const updateSettings = useUpdateSettings(user.id);
	const nodes = navigableTree(buildTree(items));

	useSyncTheme(settings.theme, (theme) => updateSettings.mutate({ theme }));

	const actions = (
		<div className="flex items-center gap-1">
			<ThemeToggle
				value={settings.theme ?? undefined}
				onValueChange={(theme) => updateSettings.mutate({ theme })}
			/>
			<UserMenu name={user.name} email={user.email} />
		</div>
	);

	if (settings.menuLayout === "vertical") {
		return (
			<VerticalLayout
				nodes={nodes}
				actions={actions}
				collapsed={settings.sidebarCollapsed}
				onCollapsedChange={(sidebarCollapsed) => updateSettings.mutate({ sidebarCollapsed })}
			/>
		);
	}

	return <HorizontalLayout nodes={nodes} actions={actions} />;
}

function HorizontalLayout({ nodes, actions }: LayoutProps) {
	return (
		<div className="min-h-screen bg-muted/40">
			<header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur print:hidden">
				<div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
					<div className="lg:hidden">
						<MobileMenu nodes={nodes} />
					</div>
					<Link to="/dashboard" className="flex shrink-0 items-center gap-2">
						<BrandMark />
						<span className="hidden sm:inline">
							<BrandName />
						</span>
					</Link>
					<div className="flex flex-1 justify-center">
						<CommandMenu nodes={nodes} />
					</div>
					{actions}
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

function VerticalLayout({
	nodes,
	actions,
	collapsed,
	onCollapsedChange,
}: LayoutProps & { collapsed: boolean; onCollapsedChange: (collapsed: boolean) => void }) {
	return (
		<SidebarProvider open={!collapsed} onOpenChange={(open) => onCollapsedChange(!open)}>
			<div className="contents print:hidden">
				<AppSidebar nodes={nodes} />
			</div>
			<SidebarInset className="min-w-0">
				<div className="flex flex-1 flex-col bg-muted/40">
					<header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur sm:px-6 print:hidden">
						<SidebarTrigger aria-label="Show or hide the menu (Ctrl+B)" />
						<Separator orientation="vertical" className="my-auto h-5" />
						<div className="flex flex-1 justify-center">
							<CommandMenu nodes={nodes} />
						</div>
						{actions}
					</header>
					<div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
						<Outlet />
					</div>
				</div>
			</SidebarInset>
		</SidebarProvider>
	);
}

function UserMenu({ name, email }: { name: string; email: string }) {
	const router = useRouter();
	const signOut = useServerFn(signOutFn);
	const [pending, setPending] = useState(false);

	async function handleSignOut() {
		setPending(true);
		await signOut();
		await router.navigate({ to: "/sign-in" });
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={<Button variant="ghost" size="icon" aria-label={`Account: ${name}`} />}
			>
				<Avatar>
					<AvatarFallback>{initials(name)}</AvatarFallback>
				</Avatar>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-56">
				<DropdownMenuGroup>
					<DropdownMenuLabel>
						<span className="block truncate text-foreground">{name}</span>
						<span className="block truncate">{email}</span>
					</DropdownMenuLabel>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuItem render={<Link to="/settings" />}>
					<Settings />
					Settings
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem onClick={handleSignOut} disabled={pending}>
					<LogOut />
					Sign out
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
