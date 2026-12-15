import type { CustomerSearchParams } from "../lib/search-schema";

export const customerKeys = {
	all: ["customers"] as const,
	searches: () => [...customerKeys.all, "search"] as const,
	search: (params: CustomerSearchParams) => [...customerKeys.searches(), params] as const,
	profiles: () => [...customerKeys.all, "profile"] as const,
	profile: (customerId: string) => [...customerKeys.profiles(), customerId] as const,
	photo: (customerId: string) => [...customerKeys.all, "photo", customerId] as const,
	formOptions: () => [...customerKeys.all, "form-options"] as const,
};
