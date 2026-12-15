import { createServerFn } from "@tanstack/react-start";

import {
	confirmPasswordSchema,
	signOutSessionSchema,
} from "#/features/settings/lib/session-schema";
import type { BrowserSessions } from "#/features/settings/types";

import { findUserById } from "./db";
import { authMiddleware } from "./middleware";
import { deleteOtherSessions, deleteOwnedSession, listSessions } from "./sessions-db";
import { validateWith } from "./validate";

async function confirmPassword(userId: number, password: string) {
	const row = findUserById(userId);

	if (!row || !(await Bun.password.verify(password, row.password_hash))) {
		throw new Error("That password is not right.");
	}
}

export const listSessionsFn = createServerFn({ method: "GET" })
	.middleware([authMiddleware])
	.handler(({ context }): BrowserSessions => ({
		currentId: context.sessionId,
		sessions: listSessions(context.user.id).map((row) => ({
			id: row.id,
			userAgent: row.user_agent,
			ipAddress: row.ip_address,
			lastActiveAt: new Date(row.last_activity * 1000).toISOString(),
		})),
	}));

export const signOutSessionFn = createServerFn({ method: "POST" })
	.middleware([authMiddleware])
	.validator(validateWith(signOutSessionSchema))
	.handler(async ({ context, data }) => {
		if (data.id === context.sessionId) {
			throw new Error("Use Sign out in the account menu to sign out of this device.");
		}

		await confirmPassword(context.user.id, data.password);

		if (!deleteOwnedSession(context.user.id, data.id)) {
			throw new Error("That session is already signed out.");
		}
	});

export const signOutOtherSessionsFn = createServerFn({ method: "POST" })
	.middleware([authMiddleware])
	.validator(validateWith(confirmPasswordSchema))
	.handler(async ({ context, data }) => {
		await confirmPassword(context.user.id, data.password);

		return { count: deleteOtherSessions(context.user.id, context.sessionId) };
	});
