import { queryOptions } from "@tanstack/react-query";

import { listMenuItemsFn } from "#/server/menu";

import { menuKeys } from "./keys";

export const menuQueries = {
	items: () =>
		queryOptions({
			queryKey: menuKeys.items(),
			queryFn: () => listMenuItemsFn(),
			staleTime: 5 * 60 * 1000,
		}),
};
