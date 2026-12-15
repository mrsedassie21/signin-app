import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { signOutOtherSessionsFn, signOutSessionFn } from "#/server/sessions";

import type { ConfirmPasswordValues, SignOutSessionValues } from "../lib/session-schema";
import { settingsKeys } from "./keys";

function useInvalidateSessions() {
	const queryClient = useQueryClient();

	return () => queryClient.invalidateQueries({ queryKey: settingsKeys.sessions() });
}

export function useSignOutSession() {
	const signOutSession = useServerFn(signOutSessionFn);
	const invalidate = useInvalidateSessions();

	return useMutation({
		mutationFn: (values: SignOutSessionValues) => signOutSession({ data: values }),
		onSuccess: invalidate,
	});
}

export function useSignOutOtherSessions() {
	const signOutOtherSessions = useServerFn(signOutOtherSessionsFn);
	const invalidate = useInvalidateSessions();

	return useMutation({
		mutationFn: (values: ConfirmPasswordValues) => signOutOtherSessions({ data: values }),
		onSuccess: invalidate,
	});
}
