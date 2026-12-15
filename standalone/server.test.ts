import { describe, expect, test } from "bun:test";

import { createFetch, toAssets } from "./server";

const app = { fetch: () => new Response("from the app") };

function file(name: string, body: string, type: string) {
	return new File([body], name, { type });
}

describe("toAssets", () => {
	test("maps client files to the path the browser asks for", () => {
		const assets = toAssets([file("client/assets/app-abc.js", "js", "text/javascript")]);

		expect([...assets.keys()]).toEqual(["/assets/app-abc.js"]);
	});

	test("accepts Windows path separators", () => {
		const assets = toAssets([file("client\\assets\\app-abc.js", "js", "text/javascript")]);

		expect([...assets.keys()]).toEqual(["/assets/app-abc.js"]);
	});

	test("leaves out files that are not client files", () => {
		const assets = toAssets([file("server/server.js", "js", "text/javascript")]);

		expect(assets.size).toBe(0);
	});
});

describe("createFetch", () => {
	const assets = toAssets([
		file("client/assets/app-abc.css", "body{}", "text/css"),
		file("client/favicon.ico", "icon", "image/x-icon"),
	]);
	const handle = createFetch(app, assets);

	test("serves a hashed asset and lets the browser keep it", async () => {
		const response = await handle(new Request("http://localhost/assets/app-abc.css"));

		expect(await response.text()).toBe("body{}");
		expect(response.headers.get("content-type")).toContain("text/css");
		expect(response.headers.get("cache-control")).toContain("immutable");
	});

	test("caches other static files for a short time", async () => {
		const response = await handle(new Request("http://localhost/favicon.ico"));

		expect(response.headers.get("cache-control")).toBe("public, max-age=3600");
	});

	test("hands pages to the app", async () => {
		const response = await handle(new Request("http://localhost/sign-in"));

		expect(await response.text()).toBe("from the app");
	});

	test("hands a post on an asset path to the app", async () => {
		const response = await handle(
			new Request("http://localhost/assets/app-abc.css", { method: "POST" }),
		);

		expect(await response.text()).toBe("from the app");
	});
});
