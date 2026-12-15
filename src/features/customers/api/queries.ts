import { keepPreviousData, queryOptions } from "@tanstack/react-query";

import {
	getCustomerFormOptionsFn,
	getCustomerPhotoFn,
	getCustomerProfileFn,
	searchCustomersFn,
} from "#/server/customers";

import { hasCriteria, toSearchParams } from "../lib/search-schema";
import type { CustomerSearchParams } from "../lib/search-schema";
import { customerKeys } from "./keys";

export const customerQueries = {
	search: (params: CustomerSearchParams) => {
		const criteria = toSearchParams(params);

		return queryOptions({
			queryKey: customerKeys.search(criteria),
			queryFn: () => searchCustomersFn({ data: criteria }),
			enabled: hasCriteria(criteria),
			placeholderData: keepPreviousData,
			staleTime: 30 * 1000,
		});
	},

	profile: (customerId: string) =>
		queryOptions({
			queryKey: customerKeys.profile(customerId),
			queryFn: () => getCustomerProfileFn({ data: { customerId } }),
		}),

	photo: (customerId: string) =>
		queryOptions({
			queryKey: customerKeys.photo(customerId),
			queryFn: () => getCustomerPhotoFn({ data: { customerId } }),
			staleTime: Infinity,
		}),

	formOptions: () =>
		queryOptions({
			queryKey: customerKeys.formOptions(),
			queryFn: () => getCustomerFormOptionsFn(),
			staleTime: 10 * 60 * 1000,
		}),
};
