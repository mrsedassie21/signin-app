import { z } from "zod";

const text = z.string().trim().max(100);

export const searchFormSchema = z.object({
	q: text,
	firstName: text,
	middleName: text,
	lastName: text,
	phone: z
		.string()
		.trim()
		.regex(/^\d{0,7}$/, "Smart numbers are up to 7 digits, like 6611234."),
	customerId: z.string().trim().max(20),
	contact: z
		.string()
		.trim()
		.regex(/^[\d\s()+-]*$/, "Use digits only, like 280 1000."),
	account: z.string().trim().regex(/^\d*$/, "Dedint accounts are numbers, like 9001234."),
});

export type SearchFormValues = z.infer<typeof searchFormSchema>;

export type SearchField = keyof SearchFormValues;

export const customerSearchParams = searchFormSchema.partial();

export type CustomerSearchParams = z.infer<typeof customerSearchParams>;

export const FIELD_KEYS = [
	"firstName",
	"middleName",
	"lastName",
	"phone",
	"customerId",
	"contact",
	"account",
] as const satisfies ReadonlyArray<SearchField>;

export function toFormValues(params: CustomerSearchParams): SearchFormValues {
	return {
		q: params.q ?? "",
		firstName: params.firstName ?? "",
		middleName: params.middleName ?? "",
		lastName: params.lastName ?? "",
		phone: params.phone ?? "",
		customerId: params.customerId ?? "",
		contact: params.contact ?? "",
		account: params.account ?? "",
	};
}

export function toSearchParams(values: CustomerSearchParams): CustomerSearchParams {
	const params: CustomerSearchParams = {};

	for (const [key, value] of Object.entries(values) as Array<[SearchField, string | undefined]>) {
		const trimmed = value?.trim();
		if (trimmed) params[key] = trimmed;
	}

	return params;
}

export function hasCriteria(params: CustomerSearchParams) {
	return Object.values(params as Record<string, unknown>).some(
		(value) => typeof value === "string" && value.trim() !== "",
	);
}

export function usesFieldSearch(params: CustomerSearchParams) {
	return FIELD_KEYS.some((key) => Boolean(params[key]?.trim()));
}
