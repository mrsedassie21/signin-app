export const TOAST_STYLES = ["classic", "rich", "pill"] as const;

export type ToastStyle = (typeof TOAST_STYLES)[number];

const STORAGE_KEY = "toast-style";
const CHANGE_EVENT = "toast-style-change";

export const toastStyleScript = `(function(){try{var s=localStorage.getItem("${STORAGE_KEY}");if(s==="rich"||s==="pill")document.documentElement.dataset.toast=s}catch(e){}})()`;

export function readToastStyle(): ToastStyle {
	const stored = localStorage.getItem(STORAGE_KEY);

	return TOAST_STYLES.find((style) => style === stored) ?? "classic";
}

function applyToastStyle(style: ToastStyle) {
	document.documentElement.dataset.toast = style;
}

export function setToastStyle(style: ToastStyle) {
	localStorage.setItem(STORAGE_KEY, style);
	applyToastStyle(style);
	window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeToToastStyle(onChange: () => void) {
	function sync() {
		applyToastStyle(readToastStyle());
		onChange();
	}

	window.addEventListener(CHANGE_EVENT, onChange);
	window.addEventListener("storage", sync);

	return () => {
		window.removeEventListener(CHANGE_EVENT, onChange);
		window.removeEventListener("storage", sync);
	};
}
