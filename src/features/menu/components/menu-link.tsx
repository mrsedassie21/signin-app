import { useRouter } from "@tanstack/react-router";
import type { ComponentProps, MouseEvent } from "react";

import { isExternalUrl } from "../lib/tree";

const opensElsewhere = (event: MouseEvent) =>
	event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

/** Links stored in the menu table are plain strings, so they cannot use the typed `Link`. */
export function MenuLink({
	url,
	onClick,
	onMouseEnter,
	children,
	...props
}: { url: string } & ComponentProps<"a">) {
	const router = useRouter();

	if (isExternalUrl(url)) {
		return (
			<a href={url} onClick={onClick} {...props}>
				{children}
			</a>
		);
	}

	return (
		<a
			href={url}
			{...props}
			onMouseEnter={(event) => {
				onMouseEnter?.(event);
				const [pathname, query = ""] = url.split("?");
				router
					.preloadRoute({
						to: pathname as "/",
						search: Object.fromEntries(new URLSearchParams(query)) as never,
					})
					.catch(() => undefined);
			}}
			onClick={(event) => {
				onClick?.(event);
				if (event.defaultPrevented || opensElsewhere(event)) return;

				event.preventDefault();
				void router.navigate({ href: url });
			}}
		>
			{children}
		</a>
	);
}
