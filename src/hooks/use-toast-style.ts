import { useSyncExternalStore } from "react";

import { readToastStyle, setToastStyle, subscribeToToastStyle } from "#/lib/toast-style";
import type { ToastStyle } from "#/lib/toast-style";

export function useToastStyle() {
	const toastStyle = useSyncExternalStore<ToastStyle>(
		subscribeToToastStyle,
		readToastStyle,
		() => "classic",
	);

	return { toastStyle, setToastStyle };
}
