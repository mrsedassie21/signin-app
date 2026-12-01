import { createMiddleware } from "@tanstack/react-start";

import { findUserById, toPublicUser } from "./db";
import { getAppSession } from "./session";

export async function currentUser() {
	const session = await getAppSession();

	if (!session.userId) {
		return { session, user: null };
	}

	const row = findUserById(session.userId);

	if (!row) {
		session.destroy();
		return { session, user: null };
	}

	return { session, user: toPublicUser(row) };
}

export const authMiddleware = createMiddleware({ type: "function" }).server(async ({ next }) => {
	const { session, user } = await currentUser();

	if (!user) {
		throw new Error("Unauthorized");
	}

	return next({ context: { user, signedInAt: session.signedInAt ?? null } });
});
