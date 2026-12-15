import { queryOptions } from "@tanstack/react-query";

import { getSettingsFn } from "#/server/settings";

import { settingsKeys } from "./keys";

export const settingsQueries = {
	user: (userId: number) =>
		queryOptions({
			queryKey: settingsKeys.user(userId),
			queryFn: () => getSettingsFn(),
			staleTime: 5 * 60 * 1000,
		}),
};
