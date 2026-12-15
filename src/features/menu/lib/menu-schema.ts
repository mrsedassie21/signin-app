import { z } from "zod";

import { MENU_ICON_NAMES } from "../types";
import type { MenuItem } from "../types";
import { isValidMenuUrl } from "./tree";

export const menuItemSchema = z.object({
	name: z.string().trim().min(1, "Enter a name.").max(40, "Keep the name under 40 characters."),
	parentId: z.string().regex(/^\d+$/, "Choose where this goes."),
	url: z
		.string()
		.trim()
		.max(300, "Keep the link under 300 characters.")
		.refine(isValidMenuUrl, "Start with / for a page in this app, or https:// for another site."),
	description: z.string().trim().max(140, "Keep the description under 140 characters."),
	icon: z.union([z.literal(""), z.enum(MENU_ICON_NAMES)]),
	visible: z.boolean(),
});

export type MenuItemValues = z.infer<typeof menuItemSchema>;

export function toFormValues(item: MenuItem | null, parentId = 0): MenuItemValues {
	return {
		name: item?.name ?? "",
		parentId: String(item?.parentId ?? parentId),
		url: item?.url ?? "",
		description: item?.description ?? "",
		icon: item?.icon ?? "",
		visible: item?.visible ?? true,
	};
}
