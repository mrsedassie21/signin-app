import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { activateOrderFn, cancelOrderFn, createOrderFn, payOrderFn } from "#/server/broadband";

import type { OrderFormValues } from "../lib/order-schema";
import type { ActivateFormValues } from "../lib/order-schema";
import { broadbandKeys } from "./keys";

function useInvalidateOrders() {
	const queryClient = useQueryClient();

	return () =>
		Promise.all([
			queryClient.invalidateQueries({ queryKey: broadbandKeys.orders() }),
			queryClient.invalidateQueries({ queryKey: broadbandKeys.catalog() }),
		]);
}

export function useCreateOrder() {
	const createOrder = useServerFn(createOrderFn);
	const invalidate = useInvalidateOrders();

	return useMutation({
		mutationFn: (values: OrderFormValues) => createOrder({ data: values }),
		onSuccess: invalidate,
	});
}

export function usePayOrder() {
	const payOrder = useServerFn(payOrderFn);
	const invalidate = useInvalidateOrders();

	return useMutation({
		mutationFn: (orderId: number) => payOrder({ data: { orderId } }),
		onSuccess: invalidate,
	});
}

export function useCancelOrder() {
	const cancelOrder = useServerFn(cancelOrderFn);
	const invalidate = useInvalidateOrders();

	return useMutation({
		mutationFn: (orderId: number) => cancelOrder({ data: { orderId } }),
		onSuccess: invalidate,
	});
}

export function useActivateOrder() {
	const activateOrder = useServerFn(activateOrderFn);
	const invalidate = useInvalidateOrders();

	return useMutation({
		mutationFn: (values: ActivateFormValues) => activateOrder({ data: values }),
		onSuccess: invalidate,
	});
}
