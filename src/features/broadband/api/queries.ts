import { queryOptions } from "@tanstack/react-query";

import {
	getCustomerFn,
	getOrderFn,
	getOrderFormCatalogFn,
	getSpeedAddonsFn,
	listCustomersFn,
	listOrdersFn,
	listSpeedsFn,
} from "#/server/broadband";

import { broadbandKeys } from "./keys";

export const broadbandQueries = {
	customers: () =>
		queryOptions({
			queryKey: broadbandKeys.customers(),
			queryFn: () => listCustomersFn(),
		}),

	customer: (customerId: string) =>
		queryOptions({
			queryKey: broadbandKeys.customer(customerId),
			queryFn: () => getCustomerFn({ data: { customerId } }),
		}),

	catalog: () =>
		queryOptions({
			queryKey: broadbandKeys.catalog(),
			queryFn: () => getOrderFormCatalogFn(),
			staleTime: 5 * 60 * 1000,
		}),

	speeds: (ctvId: number, accountTypeId: number) =>
		queryOptions({
			queryKey: broadbandKeys.speeds(ctvId, accountTypeId),
			queryFn: () => listSpeedsFn({ data: { ctvId, accountTypeId } }),
			enabled: ctvId > 0 && accountTypeId > 0,
			staleTime: 5 * 60 * 1000,
		}),

	addons: (serviceId: number) =>
		queryOptions({
			queryKey: broadbandKeys.addons(serviceId),
			queryFn: () => getSpeedAddonsFn({ data: { serviceId } }),
			enabled: serviceId > 0,
		}),

	orders: () =>
		queryOptions({
			queryKey: broadbandKeys.orders(),
			queryFn: () => listOrdersFn(),
		}),

	order: (orderId: number) =>
		queryOptions({
			queryKey: broadbandKeys.order(orderId),
			queryFn: () => getOrderFn({ data: { orderId } }),
		}),
};
