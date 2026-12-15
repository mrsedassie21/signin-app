import { useRouteContext } from "@tanstack/react-router";
import { useSyncExternalStore } from "react";

import { readMenuLayout, setMenuLayout, subscribeToMenuLayout } from "#/lib/menu-layout";

export function useMenuLayout() {
	const initial = useRouteContext({ from: "/_authed", select: (context) => context.menuLayout });
	const menuLayout = useSyncExternalStore(subscribeToMenuLayout, readMenuLayout, () => initial);

	return { menuLayout, setMenuLayout };
}
