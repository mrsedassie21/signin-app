import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { updateSettingsFn } from "#/server/settings";

import type { SettingsChanges } from "../lib/settings-schema";
import type { UserSettings } from "../types";
import { settingsKeys } from "./keys";

/** Applies the change right away, and puts it back if the server refuses it. */
export function useUpdateSettings(userId: number) {
	const queryClient = useQueryClient();
	const updateSettings = useServerFn(updateSettingsFn);

	return useMutation({
		mutationFn: (changes: SettingsChanges) => updateSettings({ data: changes }),
		onMutate: async (changes) => {
			await queryClient.cancelQueries({ queryKey: settingsKeys.user(userId) });

			const previous = queryClient.getQueryData<UserSettings>(settingsKeys.user(userId));

			if (previous) {
				queryClient.setQueryData<UserSettings>(settingsKeys.user(userId), {
					...previous,
					...changes,
				});
			}

			return { previous };
		},
		onError: (_error, _changes, result) => {
			if (result?.previous) {
				queryClient.setQueryData(settingsKeys.user(userId), result.previous);
			}
		},
		onSuccess: (settings) => queryClient.setQueryData(settingsKeys.user(userId), settings),
	});
}
