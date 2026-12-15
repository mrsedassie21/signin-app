//  @ts-check

import { tanstackConfig } from "@tanstack/eslint-config";
import jsxA11y from "eslint-plugin-jsx-a11y";

export default [
	...tanstackConfig,
	jsxA11y.flatConfigs.recommended,
	{
		rules: {
			"import/no-cycle": "off",
			"import/order": "off",
			"sort-imports": "off",
			"@typescript-eslint/array-type": "off",
			"@typescript-eslint/await-thenable": "error",
			"@typescript-eslint/no-deprecated": "error",
			"@typescript-eslint/no-floating-promises": "error",
			"@typescript-eslint/no-explicit-any": "error",
			"@typescript-eslint/no-misused-promises": "error",
			"@typescript-eslint/no-non-null-assertion": "error",
			"@typescript-eslint/require-await": "off",
			"@typescript-eslint/switch-exhaustiveness-check": "error",
			"pnpm/json-enforce-catalog": "off",
		},
	},
	{
		ignores: ["eslint.config.js", ".prettierrc", "dist/**", "release/**", "src/routeTree.gen.ts"],
	},
];
