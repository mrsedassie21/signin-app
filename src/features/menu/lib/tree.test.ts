import { describe, expect, test } from "bun:test";

import type { MenuItem } from "../types";
import {
	buildTree,
	descendantIds,
	filterTree,
	findNode,
	isValidMenuUrl,
	listLinks,
	navigableTree,
	pathTo,
} from "./tree";

const item = (overrides: Partial<MenuItem> & Pick<MenuItem, "id" | "name">): MenuItem => ({
	url: null,
	parentId: 0,
	sort: 0,
	visible: true,
	description: null,
	icon: null,
	...overrides,
});

const items: Array<MenuItem> = [
	item({ id: 1, name: "POS", sort: 10 }),
	item({ id: 2, name: "CRM", sort: 20 }),
	item({ id: 3, name: "Customer Manager", parentId: 2, sort: 10, url: "/customers" }),
	item({ id: 4, name: "Special Services", sort: 30 }),
	item({ id: 5, name: "Smart Broadband", parentId: 4, sort: 10 }),
	item({ id: 6, name: "Orders", parentId: 5, sort: 20, url: "/broadband" }),
	item({ id: 7, name: "New order", parentId: 5, sort: 10, url: "/broadband/new" }),
	item({ id: 8, name: "Hidden page", parentId: 2, sort: 20, url: "/secret", visible: false }),
];

describe("buildTree", () => {
	test("nests children under their parent in sort order", () => {
		const tree = buildTree(items);

		expect(tree.map((node) => node.name)).toEqual(["POS", "CRM", "Special Services"]);
		expect(findNode(tree, 5)?.children.map((node) => node.name)).toEqual(["New order", "Orders"]);
	});

	test("puts an item whose parent is missing at the top level", () => {
		const tree = buildTree([item({ id: 9, name: "Orphan", parentId: 404 })]);

		expect(tree.map((node) => node.name)).toEqual(["Orphan"]);
	});
});

describe("navigableTree", () => {
	test("drops hidden items and groups with nothing to open", () => {
		const tree = navigableTree(buildTree(items));

		expect(tree.map((node) => node.name)).toEqual(["CRM", "Special Services"]);
		expect(findNode(tree, 8)).toBeNull();
	});
});

describe("tree helpers", () => {
	test("descendantIds lists every level below a node", () => {
		const node = findNode(buildTree(items), 4);
		if (!node) throw new Error("Node 4 is missing from the tree.");

		expect([...descendantIds(node)].toSorted()).toEqual([5, 6, 7]);
	});

	test("pathTo returns the trail from the top level", () => {
		expect(pathTo(items, 6).map((node) => node.name)).toEqual([
			"Special Services",
			"Smart Broadband",
			"Orders",
		]);
	});

	test("filterTree keeps the parents of a match", () => {
		const tree = filterTree(buildTree(items), "orders");

		expect(tree.map((node) => node.name)).toEqual(["Special Services"]);
		expect(tree[0]?.children[0]?.children.map((node) => node.name)).toEqual(["Orders"]);
	});

	test("listLinks returns each link with its trail", () => {
		const links = listLinks(buildTree(items)).map(({ node, trail }) =>
			[...trail, node.name].join(" › "),
		);

		expect(links).toContain("Special Services › Smart Broadband › Orders");
		expect(links).toHaveLength(4);
	});
});

describe("isValidMenuUrl", () => {
	test.each([
		["", true],
		["/customers", true],
		["/broadband/new?customerId=C1", true],
		["https://legacy.example.com/newSWTool/pos/index.php", true],
		["//evil.example.com", false],
		["javascript:alert(1)", false],
		["customers", false],
	])("%p is %p", (url, valid) => {
		expect(isValidMenuUrl(url)).toBe(valid);
	});
});
