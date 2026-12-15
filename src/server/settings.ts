import { createServerFn } from "@tanstack/react-start";

import { settingsChangesSchema } from "#/features/settings/lib/settings-schema";

import { authMiddleware } from "./middleware";
import { findSettings, saveSettings } from "./settings-db";
import { validateWith } from "./validate";

export const getSettingsFn = createServerFn({ method: "GET" })
	.middleware([authMiddleware])
	.handler(({ context }) => findSettings(context.user.id));

export const updateSettingsFn = createServerFn({ method: "POST" })
	.middleware([authMiddleware])
	.validator(validateWith(settingsChangesSchema))
	.handler(({ context, data }) => saveSettings(context.user.id, data));
