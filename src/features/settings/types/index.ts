import type { Theme } from "#/lib/theme";

export const MENU_LAYOUTS = ["horizontal", "vertical"] as const;

export type MenuLayout = (typeof MENU_LAYOUTS)[number];

export type UserSettings = {
	/** Null until the user picks one, so the theme this browser already uses is kept. */
	theme: Theme | null;
	menuLayout: MenuLayout;
	sidebarCollapsed: boolean;
};

export const DEFAULT_SETTINGS: UserSettings = {
	theme: null,
	menuLayout: "horizontal",
	sidebarCollapsed: false,
};
