export const THEMES = ["light", "dark", "system"] as const;

export type Theme = (typeof THEMES)[number];

export const ACCENTS = [
	"default",
	"family",
	"graphite",
	"ocean",
	"forest",
	"sunset",
	"plum",
] as const;

export type Accent = (typeof ACCENTS)[number];

const DEFAULT_ACCENT: Accent = "default";

const STORAGE_KEY = "theme";
const ACCENT_KEY = "accent";
const CHANGE_EVENT = "theme-change";
const DARK_QUERY = "(prefers-color-scheme: dark)";

export const themeScript = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");var d=t==="dark"||(t!=="light"&&matchMedia("${DARK_QUERY}").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";var a=localStorage.getItem("${ACCENT_KEY}");if(a!=="${DEFAULT_ACCENT}"&&${JSON.stringify(ACCENTS)}.indexOf(a)>-1)r.dataset.theme=a}catch(e){}})()`;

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

export function readAccent(): Accent {
	const stored = localStorage.getItem(ACCENT_KEY);

	return ACCENTS.includes(stored as Accent) ? (stored as Accent) : DEFAULT_ACCENT;
}

function applyAccent(accent: Accent) {
	const root = document.documentElement;

	if (accent === DEFAULT_ACCENT) {
		delete root.dataset.theme;
		return;
	}

	root.dataset.theme = accent;
}

export function setAccent(accent: Accent) {
	localStorage.setItem(ACCENT_KEY, accent);
	applyAccent(accent);
	window.dispatchEvent(new Event(CHANGE_EVENT));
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
		applyAccent(readAccent());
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
