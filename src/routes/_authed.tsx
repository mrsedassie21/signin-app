import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, Outlet, createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { LogOut, Settings, Zap } from "lucide-react";
import { useState } from "react";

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
import { initials } from "#/features/customers/lib/format";
import { menuQueries } from "#/features/menu/api/queries";
import { AppMenuBar } from "#/features/menu/components/app-menu-bar";
import { MobileMenu } from "#/features/menu/components/mobile-menu";
import { buildTree, navigableTree } from "#/features/menu/lib/tree";
import { signOutFn } from "#/server/auth";

export const Route = createFileRoute("/_authed")({
	beforeLoad: ({ context, location }) => {
		if (!context.user) {
			throw redirect({ to: "/sign-in", search: { redirect: location.href } });
		}

		return { user: context.user };
	},
	loader: ({ context }) => context.queryClient.ensureQueryData(menuQueries.items()),
	component: AuthedLayout,
});

function AuthedLayout() {
	const { user } = Route.useRouteContext();
	const { data: items } = useSuspenseQuery(menuQueries.items());
	const nodes = navigableTree(buildTree(items));

	return (
		<div className="min-h-screen bg-muted/40">
			<header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur print:hidden">
				<div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
					<div className="lg:hidden">
						<MobileMenu nodes={nodes} />
					</div>
					<Link to="/dashboard" className="flex shrink-0 items-center gap-2 font-semibold">
						<span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
							<Zap className="size-4" />
						</span>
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
				<DropdownMenuItem onClick={handleSignOut} disabled={pending}>
					<LogOut />
					Sign out
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
