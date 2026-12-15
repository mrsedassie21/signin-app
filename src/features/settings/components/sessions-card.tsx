import { useQuery } from "@tanstack/react-query";
import { LogOut, Monitor, Smartphone, Tablet } from "lucide-react";
import { useState } from "react";

import { FormError } from "#/components/form-error";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { Skeleton } from "#/components/ui/skeleton";
import { toast } from "#/components/ui/toast";

import { useSignOutOtherSessions, useSignOutSession } from "../api/mutations";
import { settingsQueries } from "../api/queries";
import { deviceKind, deviceName, lastActive } from "../lib/device";
import type { DeviceKind } from "../lib/device";
import type { BrowserSession } from "../types";
import { ConfirmPasswordDialog } from "./confirm-password-dialog";

const DEVICE_ICONS: Record<DeviceKind, typeof Monitor> = {
	desktop: Monitor,
	mobile: Smartphone,
	tablet: Tablet,
};

export function SessionsCard() {
	const sessions = useQuery(settingsQueries.sessions());
	const signOutSession = useSignOutSession();
	const signOutOthers = useSignOutOtherSessions();
	const [target, setTarget] = useState<BrowserSession | null>(null);
	const [confirmingOthers, setConfirmingOthers] = useState(false);

	const list = sessions.data?.sessions ?? [];
	const currentId = sessions.data?.currentId;

	function confirmSession(password: string) {
		if (!target) return;

		signOutSession.mutate(
			{ id: target.id, password },
			{
				onSuccess: () => {
					toast.add({ title: `Signed out ${deviceName(target.userAgent)}`, type: "success" });
					setTarget(null);
				},
			},
		);
	}

	function confirmOthers(password: string) {
		signOutOthers.mutate(
			{ password },
			{
				onSuccess: () => {
					toast.add({ title: "Signed out your other sessions", type: "success" });
					setConfirmingOthers(false);
				},
			},
		);
	}

	return (
		<section id="sessions" className="scroll-mt-32">
			<Card>
				<CardHeader>
					<CardTitle>Browser sessions</CardTitle>
					<CardDescription>
						Manage and sign out your active sessions on other browsers and devices.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="grid gap-4">
						<p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
							If you see a device you don’t know, sign it out here and change your password.
						</p>
						<FormError message={sessions.error?.message ?? null} />
						{sessions.isPending ? (
							<div className="grid gap-2">
								<Skeleton className="h-16 w-full" />
								<Skeleton className="h-16 w-full" />
							</div>
						) : (
							<ItemGroup>
								{list.map((session) => (
									<SessionRow
										key={session.id}
										session={session}
										current={session.id === currentId}
										onSignOut={() => {
											signOutSession.reset();
											setTarget(session);
										}}
									/>
								))}
							</ItemGroup>
						)}
					</div>
				</CardContent>
				<CardFooter className="justify-end">
					<Button
						variant="outline"
						disabled={list.length < 2}
						onClick={() => {
							signOutOthers.reset();
							setConfirmingOthers(true);
						}}
					>
						<LogOut />
						Sign out other browser sessions
					</Button>
				</CardFooter>
			</Card>

			<ConfirmPasswordDialog
				open={target !== null}
				onOpenChange={(open) => !open && setTarget(null)}
				title="Sign out of this device"
				description="Only the device below is signed out."
				submitLabel="Sign out device"
				error={signOutSession.error?.message ?? null}
				pending={signOutSession.isPending}
				onConfirm={confirmSession}
			>
				{target && (
					<p className="rounded-md bg-muted/60 px-3 py-2 text-center text-sm font-medium">
						{deviceName(target.userAgent)}
						{target.ipAddress && ` · ${target.ipAddress}`}
					</p>
				)}
			</ConfirmPasswordDialog>

			<ConfirmPasswordDialog
				open={confirmingOthers}
				onOpenChange={setConfirmingOthers}
				title="Sign out other browser sessions"
				description="Every other browser and device signed in to this account will be signed out."
				submitLabel="Sign out other sessions"
				error={signOutOthers.error?.message ?? null}
				pending={signOutOthers.isPending}
				onConfirm={confirmOthers}
			/>
		</section>
	);
}

function SessionRow({
	session,
	current,
	onSignOut,
}: {
	session: BrowserSession;
	current: boolean;
	onSignOut: () => void;
}) {
	const Icon = DEVICE_ICONS[deviceKind(session.userAgent)];
	const line = [session.ipAddress, current ? "Active now" : lastActive(session.lastActiveAt)]
		.filter(Boolean)
		.join(" · ");

	return (
		<Item variant="outline">
			<ItemMedia variant="icon">
				<Icon />
			</ItemMedia>
			<ItemContent>
				<ItemTitle>
					{deviceName(session.userAgent)}
					{current && <Badge variant="secondary">This device</Badge>}
				</ItemTitle>
				<ItemDescription>{line}</ItemDescription>
			</ItemContent>
			{!current && (
				<ItemActions>
					<Button
						variant="ghost"
						size="icon"
						aria-label="Sign out of this device"
						title="Sign out of this device"
						onClick={onSignOut}
					>
						<LogOut />
					</Button>
				</ItemActions>
			)}
		</Item>
	);
}
