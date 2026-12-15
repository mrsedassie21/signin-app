import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { menuItemSchema } from "#/features/menu/lib/menu-schema";
import type { MenuItemValues } from "#/features/menu/lib/menu-schema";
import { ROOT_ID } from "#/features/menu/types";

import {
	countChildren,
	deleteMenuItem,
	findMenuItem,
	insertMenuItem,
	listDescendantIds,
	listMenuItems,
	moveMenuItem,
	updateMenuItem,
} from "./menu-db";
import type { MenuItemInput } from "./menu-db";
import { authMiddleware } from "./middleware";
import { validateWith } from "./validate";

const idSchema = z.number().int().positive();

function toInput(values: MenuItemValues): MenuItemInput {
	const parentId = Number(values.parentId);

	if (parentId !== ROOT_ID && !findMenuItem(parentId)) {
		throw new Error("The menu you chose to put this in no longer exists.");
	}

	return {
		name: values.name,
		url: values.url || null,
		parentId,
		visible: values.visible,
		description: values.description || null,
		icon: values.icon || null,
	};
}

export const listMenuItemsFn = createServerFn({ method: "GET" })
	.middleware([authMiddleware])
	.handler(() => listMenuItems());

export const createMenuItemFn = createServerFn({ method: "POST" })
	.middleware([authMiddleware])
	.validator(validateWith(menuItemSchema))
	.handler(({ data }) => ({ id: insertMenuItem(toInput(data)) }));

export const updateMenuItemFn = createServerFn({ method: "POST" })
	.middleware([authMiddleware])
	.validator(validateWith(menuItemSchema.extend({ id: idSchema })))
	.handler(({ data }) => {
		const input = toInput(data);

		if (input.parentId === data.id || listDescendantIds(data.id).includes(input.parentId)) {
			throw new Error("A menu cannot go inside itself or one of its own items.");
		}

		if (!updateMenuItem(data.id, input)) {
			throw new Error("This menu item no longer exists.");
		}

		return { id: data.id };
	});

export const deleteMenuItemFn = createServerFn({ method: "POST" })
	.middleware([authMiddleware])
	.validator(validateWith(z.object({ id: idSchema })))
	.handler(({ data }) => {
		const children = countChildren(data.id);

		if (children > 0) {
			throw new Error(
				`Move or delete the ${children} item${children === 1 ? "" : "s"} inside it first.`,
			);
		}

		if (!deleteMenuItem(data.id)) {
			throw new Error("This menu item no longer exists.");
		}

		return { id: data.id };
	});

export const moveMenuItemFn = createServerFn({ method: "POST" })
	.middleware([authMiddleware])
	.validator(validateWith(z.object({ id: idSchema, direction: z.enum(["up", "down"]) })))
	.handler(({ data }) => ({ moved: moveMenuItem(data.id, data.direction) }));
