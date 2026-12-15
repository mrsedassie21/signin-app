import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import {
	createMenuItemFn,
	deleteMenuItemFn,
	moveMenuItemFn,
	updateMenuItemFn,
} from "#/server/menu";

import type { MenuItemValues } from "../lib/menu-schema";
import { menuKeys } from "./keys";

function useInvalidateMenu() {
	const queryClient = useQueryClient();

	return () => queryClient.invalidateQueries({ queryKey: menuKeys.items() });
}

export function useCreateMenuItem() {
	const createMenuItem = useServerFn(createMenuItemFn);
	const invalidate = useInvalidateMenu();

	return useMutation({
		mutationFn: (values: MenuItemValues) => createMenuItem({ data: values }),
		onSuccess: invalidate,
	});
}

export function useUpdateMenuItem() {
	const updateMenuItem = useServerFn(updateMenuItemFn);
	const invalidate = useInvalidateMenu();

	return useMutation({
		mutationFn: (values: MenuItemValues & { id: number }) => updateMenuItem({ data: values }),
		onSuccess: invalidate,
	});
}

export function useDeleteMenuItem() {
	const deleteMenuItem = useServerFn(deleteMenuItemFn);
	const invalidate = useInvalidateMenu();

	return useMutation({
		mutationFn: (id: number) => deleteMenuItem({ data: { id } }),
		onSuccess: invalidate,
	});
}

export function useMoveMenuItem() {
	const moveMenuItem = useServerFn(moveMenuItemFn);
	const invalidate = useInvalidateMenu();

	return useMutation({
		mutationFn: (input: { id: number; direction: "up" | "down" }) => moveMenuItem({ data: input }),
		onSuccess: invalidate,
	});
}
