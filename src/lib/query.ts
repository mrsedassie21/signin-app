/**
 * Mark query options so a loader takes what is already cached, however old,
 * and only fetches when there is nothing. The page's own query still
 * refreshes stale data once it is on screen.
 */
export function cached<TOptions extends object>(options: TOptions) {
	return { ...options, staleTime: "static" as const };
}
