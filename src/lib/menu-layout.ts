import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";

export const MENU_LAYOUTS = ["top", "left"] as const;

export type MenuLayout = (typeof MENU_LAYOUTS)[number];

export const PAGE_SCROLL_ID = "page-scroll";

const LAYOUT_COOKIE = "menu_layout";
const SIDEBAR_COOKIE = "sidebar_state";
const CHANGE_EVENT = "menu-layout-change";
const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

const toLayout = (value: string | undefined): MenuLayout => (value === "left" ? "left" : "top");

function browserCookie(name: string) {
	return document.cookie
		.split("; ")
		.find((pair) => pair.startsWith(`${name}=`))
		?.slice(name.length + 1);
}

export const readLayoutPrefs = createIsomorphicFn()
	.server(() => ({
		menuLayout: toLayout(getCookie(LAYOUT_COOKIE)),
		sidebarOpen: getCookie(SIDEBAR_COOKIE) !== "false",
	}))
	.client(() => ({
		menuLayout: readMenuLayout(),
		sidebarOpen: browserCookie(SIDEBAR_COOKIE) !== "false",
	}));

export function readMenuLayout() {
	return toLayout(browserCookie(LAYOUT_COOKIE));
}

export function setMenuLayout(layout: MenuLayout) {
	document.cookie = `${LAYOUT_COOKIE}=${layout}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
	window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeToMenuLayout(onChange: () => void) {
	window.addEventListener(CHANGE_EVENT, onChange);

	return () => window.removeEventListener(CHANGE_EVENT, onChange);
}
