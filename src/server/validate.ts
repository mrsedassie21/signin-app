import type { z } from "zod";

export function validateWith<TOutput>(schema: z.ZodType<TOutput, any>) {
	return (data: unknown) => {
		const result = schema.safeParse(data);

		if (!result.success) {
			throw new Error(result.error.issues[0]?.message ?? "Invalid input.");
		}

		return result.data;
	};
}
