import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
	server: {
		SESSION_SECRET: z.string().min(32, "SESSION_SECRET must be at least 32 characters long."),
		NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
	},
	clientPrefix: "VITE_",
	client: {},
	runtimeEnv: process.env,
	emptyStringAsUndefined: true,
});
