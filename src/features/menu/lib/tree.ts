import { ROOT_ID } from "../types";
import type { MenuItem, MenuLinkNode, MenuNode } from "../types";

const bySortThenName = (a: MenuItem, b: MenuItem) =>
	a.sort - b.sort || a.name.localeCompare(b.name);

export function buildTree(items: Array<MenuItem>): Array<MenuNode> {
	const nodes = new Map<number, MenuNode>(
		items.map((item) => [item.id, { ...item, children: [] }]),
	);
	const roots: Array<MenuNode> = [];

	for (const node of [...nodes.values()].toSorted(bySortThenName)) {
		const parent = node.parentId === ROOT_ID ? undefined : nodes.get(node.parentId);
		(parent ? parent.children : roots).push(node);
	}

	return roots;
}

export function isExternalUrl(url: string) {
	return /^https?:\/\//i.test(url);
}

export function isValidMenuUrl(url: string) {
	if (!url) return true;
	if (/^\/(?!\/)\S*$/.test(url)) return true;
	return isExternalUrl(url) && URL.canParse(url);
}

export function hasLink(node: MenuNode): boolean {
	return Boolean(node.url) || node.children.some(hasLink);
}

/** The menu bar shows only visible items that lead somewhere. */
export function navigableTree(nodes: Array<MenuNode>): Array<MenuNode> {
	return nodes
		.filter((node) => node.visible)
		.map((node) => ({ ...node, children: navigableTree(node.children) }))
		.filter(hasLink);
}

export function flattenTree(
	nodes: Array<MenuNode>,
	depth = 0,
): Array<{ node: MenuNode; depth: number }> {
	return nodes.flatMap((node) => [{ node, depth }, ...flattenTree(node.children, depth + 1)]);
}

export function descendantIds(node: MenuNode): Set<number> {
	return new Set(flattenTree(node.children).map(({ node: child }) => child.id));
}

export function findNode(nodes: Array<MenuNode>, id: number): MenuNode | null {
	for (const node of nodes) {
		if (node.id === id) return node;
		const found = findNode(node.children, id);
		if (found) return found;
	}

	return null;
}

export function pathTo(items: Array<MenuItem>, id: number): Array<MenuItem> {
	const byId = new Map(items.map((item) => [item.id, item]));
	const path: Array<MenuItem> = [];
	let current = byId.get(id);

	while (current && !path.includes(current)) {
		path.unshift(current);
		current = byId.get(current.parentId);
	}

	return path;
}

export function filterTree(nodes: Array<MenuNode>, query: string): Array<MenuNode> {
	const needle = query.trim().toLowerCase();
	if (!needle) return nodes;

	return nodes.flatMap((node) => {
		const children = filterTree(node.children, needle);
		const matches = [node.name, node.url, node.description].some((text) =>
			text?.toLowerCase().includes(needle),
		);

		return matches || children.length > 0
			? [{ ...node, children: matches && children.length === 0 ? node.children : children }]
			: [];
	});
}

/** Every link in the tree, with the names of the menus above it. */
export function listLinks(nodes: Array<MenuNode>, trail: Array<string> = []) {
	return nodes.flatMap((node): Array<{ node: MenuLinkNode; trail: Array<string> }> => [
		...(node.url ? [{ node: { ...node, url: node.url }, trail }] : []),
		...listLinks(node.children, [...trail, node.name]),
	]);
}
