import { z } from "zod";

export const confirmPasswordSchema = z.object({
	password: z.string().min(1, "Enter your password."),
});

export const signOutSessionSchema = confirmPasswordSchema.extend({
	id: z.number().int().positive(),
});

export type ConfirmPasswordValues = z.infer<typeof confirmPasswordSchema>;
export type SignOutSessionValues = z.infer<typeof signOutSessionSchema>;
