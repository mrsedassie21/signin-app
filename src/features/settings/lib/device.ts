export type DeviceKind = "desktop" | "mobile" | "tablet";

const BROWSERS: Array<[RegExp, string]> = [
	[/Edg(e|A|iOS)?\//, "Edge"],
	[/OPR\/|Opera/, "Opera"],
	[/Firefox\/|FxiOS\//, "Firefox"],
	[/Chrome\/|CriOS\//, "Chrome"],
	[/Safari\//, "Safari"],
];

const SYSTEMS: Array<[RegExp, string]> = [
	[/Windows/, "Windows"],
	[/Android/, "Android"],
	[/iPhone|iPad|iPod/, "iOS"],
	[/Mac OS X|Macintosh/, "macOS"],
	[/CrOS/, "ChromeOS"],
	[/Linux/, "Linux"],
];

const firstMatch = (table: Array<[RegExp, string]>, userAgent: string) =>
	table.find(([pattern]) => pattern.test(userAgent))?.[1] ?? null;

export function deviceKind(userAgent: string | null): DeviceKind {
	if (!userAgent) return "desktop";
	if (/iPad|Tablet/.test(userAgent)) return "tablet";
	if (/Android/.test(userAgent)) return /Mobile/.test(userAgent) ? "mobile" : "tablet";
	if (/Mobi|iPhone|iPod/.test(userAgent)) return "mobile";

	return "desktop";
}

export function deviceName(userAgent: string | null) {
	if (!userAgent) return "Unknown device";

	const browser = firstMatch(BROWSERS, userAgent);
	const system = firstMatch(SYSTEMS, userAgent);

	if (browser && system) return `${browser} on ${system}`;

	return browser ?? system ?? "Unknown device";
}

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export function lastActive(isoDate: string, now = Date.now()) {
	const minutes = Math.round((now - new Date(isoDate).getTime()) / 60_000);

	if (minutes < 2) return "Active now";
	if (minutes < 60) return `Last active ${relative.format(-minutes, "minute")}`;
	if (minutes < 60 * 24) return `Last active ${relative.format(-Math.round(minutes / 60), "hour")}`;

	return `Last active ${relative.format(-Math.round(minutes / 1440), "day")}`;
}
