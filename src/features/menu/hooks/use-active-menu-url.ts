import { useRouterState } from "@tanstack/react-router";

import { listLinks } from "../lib/tree";
import type { MenuNode } from "../types";

/** The link that best matches the current page, so only one item is highlighted. */
export function useActiveMenuUrl(nodes: Array<MenuNode>) {
	const pathname = useRouterState({ select: (state) => state.location.pathname });

	let best: string | null = null;
	let bestLength = -1;

	for (const { node } of listLinks(nodes)) {
		const [path = ""] = node.url!.split("?");
		const matches = pathname === path || pathname.startsWith(`${path}/`);

		if (matches && path.length > bestLength) {
			best = node.url;
			bestLength = path.length;
		}
	}

	return best;
}

export function containsUrl(node: MenuNode, url: string | null): boolean {
	if (!url) return false;
	return node.url === url || node.children.some((child) => containsUrl(child, url));
}
