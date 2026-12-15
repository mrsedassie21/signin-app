import { useRouter } from "@tanstack/react-router";

const HIDDEN = new Set(["/", "/sign-in", "/sign-up"]);

const toPattern = (path: string) =>
	new RegExp(`^${path.replace(/[.*+?^{}()|[\]\\]/g, "\\$&").replace(/\\?\$[^/]+/g, "[^/]+")}$`);

/** Pages this app can open, to pick a menu link from and to catch typos. */
export function useAppPages() {
	const router = useRouter();
	const paths = [
		...new Set(
			Object.keys(router.routesByPath).map((path) =>
				path.length > 1 ? path.replace(/\/$/, "") : path,
			),
		),
	].toSorted();

	const patterns = paths.map(toPattern);

	return {
		pages: paths.filter((path) => !path.includes("$") && !HIDDEN.has(path)),
		exists: (url: string) => {
			const [bare = ""] = url.split(/[?#]/);
			const path = bare.replace(/(.)\/$/, "$1");
			return patterns.some((pattern) => pattern.test(path));
		},
	};
}
