export type Theme = "light" | "dark" | "system";

export const THEMES: Array<Theme> = ["light", "dark", "system"];

const STORAGE_KEY = "theme";
const CHANGE_EVENT = "theme-change";
const DARK_QUERY = "(prefers-color-scheme: dark)";

export const themeScript = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");var d=t==="dark"||(t!=="light"&&matchMedia("${DARK_QUERY}").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light"}catch(e){}})()`;

function isTheme(value: unknown): value is Theme {
	return THEMES.includes(value as Theme);
}

export function readTheme(): Theme {
	const stored = localStorage.getItem(STORAGE_KEY);

	return isTheme(stored) ? stored : "system";
}

function applyTheme(theme: Theme) {
	const dark = theme === "dark" || (theme === "system" && matchMedia(DARK_QUERY).matches);
	const root = document.documentElement;

	root.classList.toggle("dark", dark);
	root.style.colorScheme = dark ? "dark" : "light";
}

export function setTheme(theme: Theme) {
	localStorage.setItem(STORAGE_KEY, theme);
	applyTheme(theme);
	window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeToTheme(onChange: () => void) {
	const media = matchMedia(DARK_QUERY);

	function sync() {
		applyTheme(readTheme());
		onChange();
	}

	window.addEventListener(CHANGE_EVENT, onChange);
	window.addEventListener("storage", sync);
	media.addEventListener("change", sync);

	return () => {
		window.removeEventListener(CHANGE_EVENT, onChange);
		window.removeEventListener("storage", sync);
		media.removeEventListener("change", sync);
	};
}
