import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { APP_ENVS } from "#/lib/app-env";

export const env = createEnv({
	server: {
		SESSION_SECRET: z.string().min(32, "SESSION_SECRET must be at least 32 characters long."),
		APP_ENV: z.enum(APP_ENVS).default("local"),
	},
	clientPrefix: "VITE_",
	client: {},
	runtimeEnv: process.env,
	emptyStringAsUndefined: true,
});
