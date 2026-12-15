export const broadbandKeys = {
	all: ["broadband"] as const,
	customers: () => [...broadbandKeys.all, "customers"] as const,
	customer: (customerId: string) => [...broadbandKeys.customers(), customerId] as const,
	catalog: () => [...broadbandKeys.all, "catalog"] as const,
	speeds: (ctvId: number, accountTypeId: number) =>
		[...broadbandKeys.catalog(), "speeds", ctvId, accountTypeId] as const,
	addons: (serviceId: number) => [...broadbandKeys.catalog(), "addons", serviceId] as const,
	orders: () => [...broadbandKeys.all, "orders"] as const,
	order: (orderId: number) => [...broadbandKeys.orders(), orderId] as const,
};
