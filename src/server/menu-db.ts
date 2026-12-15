import { MENU_ICON_NAMES, ROOT_ID } from "#/features/menu/types";
import type { MenuIconName, MenuItem } from "#/features/menu/types";

import { db } from "./db";
import { required } from "./row";

// Same shape as the legacy `module` table: top-level menus have moduleparent 0
// and `menu` decides whether an item shows in the menu bar.
db.run(`
  CREATE TABLE IF NOT EXISTS module (
    moduleid INTEGER PRIMARY KEY AUTOINCREMENT,
    modulename TEXT NOT NULL,
    moduleurl TEXT,
    moduleparent INTEGER NOT NULL DEFAULT 0,
    sort INTEGER NOT NULL DEFAULT 0,
    menu INTEGER NOT NULL DEFAULT 1,
    description TEXT,
    icon TEXT
  );
  CREATE INDEX IF NOT EXISTS module_parent ON module(moduleparent, sort);
`);

seedMenu();

type SeedItem = {
	name: string;
	url?: string;
	description?: string;
	icon?: MenuIconName;
	children?: Array<SeedItem>;
};

function seedMenu() {
	const { count } = required(
		db.query<{ count: number }, []>("SELECT COUNT(*) AS count FROM module").get(),
	);

	if (count > 0) return;

	const tree: Array<SeedItem> = [
		{ name: "POS", icon: "shopping-cart" },
		{ name: "Gimme Dalla", icon: "wallet" },
		{ name: "Billing", icon: "receipt" },
		{ name: "Inventory", icon: "package" },
		{
			name: "CRM",
			icon: "users",
			children: [
				{
					name: "Customer Manager",
					url: "/customers",
					description: "Find a customer by name, ID, phone or Dedint account.",
					icon: "user-search",
				},
				{
					name: "New Customer",
					url: "/customers/new",
					description: "Register a person, business or government office.",
					icon: "user-plus",
				},
			],
		},
		{
			name: "Special Services",
			icon: "star",
			children: [
				{
					name: "Smart Broadband",
					icon: "wifi",
					children: [
						{
							name: "Broadband Orders",
							url: "/broadband",
							description: "Orders waiting for payment or activation.",
							icon: "list",
						},
						{
							name: "New Broadband Order",
							url: "/broadband/new",
							description: "Start new broadband service for a customer.",
							icon: "router",
						},
					],
				},
			],
		},
		{ name: "Electronic Pins", icon: "key-round" },
		{ name: "Reports", icon: "chart-column" },
		{ name: "Tools", icon: "wrench" },
		{
			name: "Configuration",
			icon: "settings",
			children: [
				{
					name: "Menu Manager",
					url: "/settings/menus",
					description: "Add, rename and arrange the menus.",
					icon: "layers",
				},
			],
		},
		{ name: "ADM", icon: "shield" },
		{ name: "HR", icon: "briefcase" },
		{ name: "Huawei", icon: "cpu" },
	];

	const insert = db.query<{ moduleid: number }, Array<string | number | null>>(
		`INSERT INTO module (modulename, moduleurl, moduleparent, sort, description, icon)
     VALUES (?, ?, ?, ?, ?, ?) RETURNING moduleid`,
	);

	const insertAll = (items: Array<SeedItem>, parentId: number) => {
		items.forEach((item, index) => {
			const { moduleid } = required(
				insert.get(
					item.name,
					item.url ?? null,
					parentId,
					(index + 1) * 10,
					item.description ?? null,
					item.icon ?? null,
				),
			);
			insertAll(item.children ?? [], moduleid);
		});
	};

	db.transaction(() => insertAll(tree, ROOT_ID))();
}

type ModuleRow = {
	moduleid: number;
	modulename: string;
	moduleurl: string | null;
	moduleparent: number;
	sort: number;
	menu: number;
	description: string | null;
	icon: string | null;
};

function toMenuItem(row: ModuleRow): MenuItem {
	return {
		id: row.moduleid,
		name: row.modulename,
		url: row.moduleurl,
		parentId: row.moduleparent,
		sort: row.sort,
		visible: row.menu === 1,
		description: row.description,
		icon: MENU_ICON_NAMES.includes(row.icon as MenuIconName) ? (row.icon as MenuIconName) : null,
	};
}

export function listMenuItems() {
	return db
		.query<ModuleRow, []>("SELECT * FROM module ORDER BY moduleparent, sort, modulename")
		.all()
		.map(toMenuItem);
}

export function findMenuItem(id: number) {
	const row = db.query<ModuleRow, [number]>("SELECT * FROM module WHERE moduleid = ?").get(id);

	return row ? toMenuItem(row) : null;
}

export function listDescendantIds(id: number) {
	return db
		.query<{ moduleid: number }, [number]>(
			`WITH RECURSIVE below(moduleid) AS (
         SELECT moduleid FROM module WHERE moduleparent = ?
         UNION SELECT m.moduleid FROM module m JOIN below b ON m.moduleparent = b.moduleid
       )
       SELECT moduleid FROM below`,
		)
		.all(id)
		.map((row) => row.moduleid);
}

function nextSort(parentId: number) {
	return (
		(required(
			db
				.query<{ last: number | null }, [number]>(
					"SELECT MAX(sort) AS last FROM module WHERE moduleparent = ?",
				)
				.get(parentId),
		).last ?? 0) + 10
	);
}

export type MenuItemInput = {
	name: string;
	url: string | null;
	parentId: number;
	visible: boolean;
	description: string | null;
	icon: MenuIconName | null;
};

export function insertMenuItem(input: MenuItemInput) {
	return required(
		db
			.query<{ moduleid: number }, Array<string | number | null>>(
				`INSERT INTO module (modulename, moduleurl, moduleparent, sort, menu, description, icon)
       VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING moduleid`,
			)
			.get(
				input.name,
				input.url,
				input.parentId,
				nextSort(input.parentId),
				input.visible ? 1 : 0,
				input.description,
				input.icon,
			),
	).moduleid;
}

export function updateMenuItem(id: number, input: MenuItemInput) {
	const current = findMenuItem(id);
	if (!current) return false;

	const sort = current.parentId === input.parentId ? current.sort : nextSort(input.parentId);

	db.query(
		`UPDATE module SET modulename = ?, moduleurl = ?, moduleparent = ?, sort = ?, menu = ?, description = ?, icon = ?
     WHERE moduleid = ?`,
	).run(
		input.name,
		input.url,
		input.parentId,
		sort,
		input.visible ? 1 : 0,
		input.description,
		input.icon,
		id,
	);

	return true;
}

export function countChildren(id: number) {
	return required(
		db
			.query<{ count: number }, [number]>(
				"SELECT COUNT(*) AS count FROM module WHERE moduleparent = ?",
			)
			.get(id),
	).count;
}

export function deleteMenuItem(id: number) {
	return db.query("DELETE FROM module WHERE moduleid = ?").run(id).changes === 1;
}

export function moveMenuItem(id: number, direction: "up" | "down") {
	return db.transaction(() => {
		const item = findMenuItem(id);
		if (!item) return false;

		const siblings = db
			.query<{ moduleid: number }, [number]>(
				"SELECT moduleid FROM module WHERE moduleparent = ? ORDER BY sort, modulename",
			)
			.all(item.parentId)
			.map((row) => row.moduleid);

		const from = siblings.indexOf(id);
		const to = direction === "up" ? from - 1 : from + 1;
		const moved = siblings[from];
		const swapped = siblings[to];
		if (moved === undefined || swapped === undefined) return false;

		siblings[from] = swapped;
		siblings[to] = moved;

		const setSort = db.query("UPDATE module SET sort = ? WHERE moduleid = ?");
		siblings.forEach((siblingId, index) => setSort.run((index + 1) * 10, siblingId));

		return true;
	})();
}
