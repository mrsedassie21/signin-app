import { queryOptions } from "@tanstack/react-query";

import { listSessionsFn } from "#/server/sessions";

import { settingsKeys } from "./keys";

export const settingsQueries = {
	sessions: () =>
		queryOptions({
			queryKey: settingsKeys.sessions(),
			queryFn: () => listSessionsFn(),
		}),
};
