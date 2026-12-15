import { describe, expect, test } from "bun:test";

import { deviceKind, deviceName, lastActive } from "./device";

const CHROME_LINUX =
	"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const EDGE_WINDOWS =
	"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0";
const SAFARI_IPHONE =
	"Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const CHROME_ANDROID_TABLET =
	"Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const FIREFOX_MAC =
	"Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:133.0) Gecko/20100101 Firefox/133.0";

describe("deviceName", () => {
	test("names the browser and the system", () => {
		expect(deviceName(CHROME_LINUX)).toBe("Chrome on Linux");
		expect(deviceName(EDGE_WINDOWS)).toBe("Edge on Windows");
		expect(deviceName(SAFARI_IPHONE)).toBe("Safari on iOS");
		expect(deviceName(CHROME_ANDROID_TABLET)).toBe("Chrome on Android");
		expect(deviceName(FIREFOX_MAC)).toBe("Firefox on macOS");
	});

	test("falls back when the user agent says nothing useful", () => {
		expect(deviceName(null)).toBe("Unknown device");
		expect(deviceName("curl/8.11.0")).toBe("Unknown device");
	});
});

describe("deviceKind", () => {
	test("tells phones, tablets and desktops apart", () => {
		expect(deviceKind(CHROME_LINUX)).toBe("desktop");
		expect(deviceKind(SAFARI_IPHONE)).toBe("mobile");
		expect(deviceKind(CHROME_ANDROID_TABLET)).toBe("tablet");
		expect(deviceKind(null)).toBe("desktop");
	});
});

describe("lastActive", () => {
	const now = Date.parse("2026-12-15T12:00:00Z");

	test("reads as a distance from now", () => {
		expect(lastActive("2026-12-15T11:59:30Z", now)).toBe("Active now");
		expect(lastActive("2026-12-15T11:45:00Z", now)).toBe("Last active 15 minutes ago");
		expect(lastActive("2026-12-15T09:00:00Z", now)).toBe("Last active 3 hours ago");
		expect(lastActive("2026-12-13T12:00:00Z", now)).toBe("Last active 2 days ago");
	});
});
