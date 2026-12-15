import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { broadbandKeys } from "#/features/broadband/api/keys";
import { createCustomerFn } from "#/server/customers";

import type { CustomerFormValues } from "../lib/customer-schema";
import { customerKeys } from "./keys";

export function useCreateCustomer() {
	const createCustomer = useServerFn(createCustomerFn);
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (values: CustomerFormValues) => createCustomer({ data: values }),
		onSuccess: () =>
			Promise.all([
				queryClient.invalidateQueries({ queryKey: customerKeys.searches() }),
				queryClient.invalidateQueries({ queryKey: broadbandKeys.customers() }),
			]),
	});
}
