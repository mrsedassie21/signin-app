export const TOAST_STYLES = ["classic", "rich"] as const;

export type ToastStyle = (typeof TOAST_STYLES)[number];

const STORAGE_KEY = "toast-style";
const CHANGE_EVENT = "toast-style-change";

export const toastStyleScript = `(function(){try{if(localStorage.getItem("${STORAGE_KEY}")==="rich")document.documentElement.dataset.toast="rich"}catch(e){}})()`;

export function readToastStyle(): ToastStyle {
	return localStorage.getItem(STORAGE_KEY) === "rich" ? "rich" : "classic";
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
