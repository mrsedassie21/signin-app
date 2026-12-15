import { APP_ENVS } from "../src/lib/app-env";

type App = { fetch: (request: Request) => Response | Promise<Response> };

// `--asset=dist/client` embeds the folder under its own name, without `dist`.
const CLIENT_ROOT = "client";
const ONE_YEAR = "public, max-age=31536000, immutable";
const ONE_HOUR = "public, max-age=3600";

/** Map each embedded client file to the URL path the browser asks for. */
export function toAssets(files: ReadonlyArray<Blob>) {
	const assets = new Map<string, Blob>();

	for (const file of files) {
		const name = "name" in file && typeof file.name === "string" ? file.name : "";
		const path = name.replaceAll("\\", "/");

		if (path.startsWith(`${CLIENT_ROOT}/`)) {
			assets.set(path.slice(CLIENT_ROOT.length), file);
		}
	}

	return assets;
}

export function createFetch(app: App, assets: ReadonlyMap<string, Blob>) {
	return (request: Request) => {
		const { pathname } = new URL(request.url);
		const asset = request.method === "GET" ? assets.get(pathname) : undefined;

		if (!asset) return app.fetch(request);

		// Vite puts a content hash in every name under /assets, so those never change.
		const cacheControl = pathname.startsWith("/assets/") ? ONE_YEAR : ONE_HOUR;

		return new Response(asset, { headers: { "cache-control": cacheControl } });
	};
}

export function start(app: App) {
	// The app only checks this on the first request, which is too late to notice.
	if ((process.env.SESSION_SECRET ?? "").length < 32) {
		console.error(
			"Set SESSION_SECRET to at least 32 characters, in the environment or a .env file.",
		);
		process.exit(1);
	}

	const appEnv = process.env.APP_ENV;
	if (appEnv && !APP_ENVS.some((name) => name === appEnv)) {
		console.error(`Set APP_ENV to one of: ${APP_ENVS.join(", ")}. It is "${appEnv}" now.`);
		process.exit(1);
	}

	const server = Bun.serve({
		port: Number(process.env.PORT ?? 3000),
		hostname: process.env.HOST ?? "0.0.0.0",
		fetch: createFetch(app, toAssets(Bun.embeddedFiles)),
	});

	console.log(`Listening on ${server.url}`);

	return server;
}
