//  @ts-check

import { tanstackConfig } from "@tanstack/eslint-config";

export default [
	...tanstackConfig,
	{
		rules: {
			"import/no-cycle": "off",
			"import/order": "off",
			"sort-imports": "off",
			"@typescript-eslint/array-type": "off",
			"@typescript-eslint/no-deprecated": "error",
			"@typescript-eslint/no-explicit-any": "error",
			"@typescript-eslint/no-misused-promises": "error",
			"@typescript-eslint/no-non-null-assertion": "error",
			"@typescript-eslint/require-await": "off",
			"pnpm/json-enforce-catalog": "off",
		},
	},
	{
		// shadcn generates these files, so keep them as the CLI writes them.
		files: ["src/components/ui/**"],
		rules: {
			"@typescript-eslint/consistent-type-imports": "off",
			"@typescript-eslint/no-unnecessary-condition": "off",
			"@typescript-eslint/no-unnecessary-type-assertion": "off",
			"import/consistent-type-specifier-style": "off",
			"no-shadow": "off",
		},
	},
	{
		ignores: ["eslint.config.js", ".prettierrc", "dist/**", "release/**", "src/routeTree.gen.ts"],
	},
];
