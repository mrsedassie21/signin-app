import { Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ChevronsUpDown, LogOut, Settings } from "lucide-react";
import { useState } from "react";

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
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "#/components/ui/sidebar";
import { initials } from "#/features/customers/lib/format";
import { signOutFn } from "#/server/auth";

type Props = { name: string; email: string };

export function UserMenu({ name, email }: Props) {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={<Button variant="ghost" size="icon" aria-label={`Account: ${name}`} />}
			>
				<Avatar>
					<AvatarFallback>{initials(name)}</AvatarFallback>
				</Avatar>
			</DropdownMenuTrigger>
			<UserMenuItems name={name} email={email} side="bottom" />
		</DropdownMenu>
	);
}

export function SidebarUserMenu({ name, email }: Props) {
	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<DropdownMenu>
					<DropdownMenuTrigger render={<SidebarMenuButton size="lg" tooltip={name} />}>
						<Avatar>
							<AvatarFallback>{initials(name)}</AvatarFallback>
						</Avatar>
						<span className="grid flex-1 text-left text-sm leading-tight">
							<span className="truncate font-medium">{name}</span>
							<span className="truncate text-xs text-muted-foreground">{email}</span>
						</span>
						<ChevronsUpDown className="ml-auto" />
					</DropdownMenuTrigger>
					<UserMenuItems name={name} email={email} side="right" />
				</DropdownMenu>
			</SidebarMenuItem>
		</SidebarMenu>
	);
}

function UserMenuItems({ name, email, side }: Props & { side: "bottom" | "right" }) {
	const router = useRouter();
	const signOut = useServerFn(signOutFn);
	const [pending, setPending] = useState(false);

	async function handleSignOut() {
		setPending(true);
		await signOut();
		await router.navigate({ to: "/sign-in" });
	}

	return (
		<DropdownMenuContent side={side} align="end" className="w-56">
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
			<DropdownMenuItem onClick={() => void handleSignOut()} disabled={pending}>
				<LogOut />
				Sign out
			</DropdownMenuItem>
		</DropdownMenuContent>
	);
}
