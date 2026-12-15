import { z } from "zod";

import { THEMES } from "#/lib/theme";

import { MENU_LAYOUTS } from "../types";

export const preferencesSchema = z.object({
	theme: z.enum(THEMES, "Pick a theme."),
	menuLayout: z.enum(MENU_LAYOUTS, "Pick a menu layout."),
});

export type PreferencesValues = z.infer<typeof preferencesSchema>;

export const settingsChangesSchema = preferencesSchema
	.extend({ sidebarCollapsed: z.boolean() })
	.partial();

export type SettingsChanges = z.infer<typeof settingsChangesSchema>;
