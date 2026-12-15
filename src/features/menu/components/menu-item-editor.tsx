import { useForm, useSelector } from "@tanstack/react-form";
import { ChevronDown, Link2, Trash2, TriangleAlert } from "lucide-react";
import { Fragment } from "react";

import { FormError } from "#/components/form-error";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "#/components/ui/alert-dialog";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "#/components/ui/input-group";
import { NativeSelect, NativeSelectOption } from "#/components/ui/native-select";
import { Spinner } from "#/components/ui/spinner";
import { Switch } from "#/components/ui/switch";
import { toast } from "#/components/ui/toast";

import { useCreateMenuItem, useDeleteMenuItem, useUpdateMenuItem } from "../api/mutations";
import { useAppPages } from "../hooks/use-app-pages";
import { menuItemSchema, toFormValues } from "../lib/menu-schema";
import { descendantIds, findNode, flattenTree, isExternalUrl, pathTo } from "../lib/tree";
import { ROOT_ID } from "../types";
import type { MenuItem, MenuNode } from "../types";
import { IconPicker } from "./icon-picker";

export type Selection = { mode: "edit"; id: number } | { mode: "create"; parentId: number };

const isInvalid = (meta: { isTouched: boolean; isValid: boolean }) =>
	meta.isTouched && !meta.isValid;

export function MenuItemEditor({
	selection,
	items,
	tree,
	onSaved,
	onDeleted,
	onCancel,
}: {
	selection: Selection;
	items: Array<MenuItem>;
	tree: Array<MenuNode>;
	onSaved: (id: number) => void;
	onDeleted: () => void;
	onCancel: () => void;
}) {
	const createItem = useCreateMenuItem();
	const updateItem = useUpdateMenuItem();
	const { pages, exists } = useAppPages();

	const editing = selection.mode === "edit";
	const item = editing ? (items.find((entry) => entry.id === selection.id) ?? null) : null;
	const node = item ? findNode(tree, item.id) : null;
	const parentId = selection.mode === "create" ? selection.parentId : (item?.parentId ?? ROOT_ID);
	const blocked = node ? new Set([node.id, ...descendantIds(node)]) : new Set<number>();
	const parentChoices = flattenTree(tree).filter(({ node: choice }) => !blocked.has(choice.id));
	const trail = pathTo(items, editing ? selection.id : parentId);

	const form = useForm({
		defaultValues: toFormValues(item, parentId),
		validators: { onSubmit: menuItemSchema },
		onSubmit: async ({ value }) => {
			if (item) {
				await updateItem.mutateAsync({ ...value, id: item.id });
				toast.add({ title: `Saved “${value.name}”`, type: "success" });
				onSaved(item.id);
				return;
			}

			const { id } = await createItem.mutateAsync(value);
			toast.add({ title: `Added “${value.name}”`, type: "success" });
			onSaved(id);
		},
	});

	const url = useSelector(form.store, (state) => state.values.url.trim());
	const isSubmitting = useSelector(form.store, (state) => state.isSubmitting);
	const unknownPage = url.startsWith("/") && !exists(url);
	const error = (item ? updateItem.error : createItem.error)?.message ?? null;

	return (
		<Card>
			<CardHeader>
				<CardTitle>{item ? `Edit “${item.name}”` : "New menu item"}</CardTitle>
				<CardDescription>
					{trail.length > 0 ? (
						<span className="flex flex-wrap items-center gap-1">
							{trail.map((step, index) => (
								<Fragment key={step.id}>
									{index > 0 && <span aria-hidden="true">›</span>}
									<span>{step.name}</span>
								</Fragment>
							))}
							{!item && <span aria-hidden="true">› …</span>}
						</span>
					) : (
						"Goes straight into the menu bar."
					)}
				</CardDescription>
			</CardHeader>
			<form
				noValidate
				onSubmit={(event) => {
					event.preventDefault();
					void form.handleSubmit();
				}}
				className="contents"
			>
				<CardContent>
					<FieldGroup>
						<form.Field name="name">
							{(field) => (
								<Field data-invalid={isInvalid(field.state.meta)}>
									<FieldLabel htmlFor="menu-name">Name</FieldLabel>
									<Input
										id="menu-name"
										autoFocus
										autoComplete="off"
										placeholder="e.g. Customer Manager"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(event) => field.handleChange(event.target.value)}
										aria-invalid={isInvalid(field.state.meta)}
									/>
									<FieldError errors={field.state.meta.errors} />
								</Field>
							)}
						</form.Field>

						<form.Field name="parentId">
							{(field) => (
								<Field data-invalid={isInvalid(field.state.meta)}>
									<FieldLabel htmlFor="menu-parent">Inside</FieldLabel>
									<NativeSelect
										id="menu-parent"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(event) => field.handleChange(event.target.value)}
										aria-invalid={isInvalid(field.state.meta)}
										className="w-full"
									>
										<NativeSelectOption value={String(ROOT_ID)}>
											Top level (menu bar)
										</NativeSelectOption>
										{parentChoices.map(({ node: choice, depth }) => (
											<NativeSelectOption key={choice.id} value={String(choice.id)}>
												{`${"   ".repeat(depth + 1)}${choice.name}`}
											</NativeSelectOption>
										))}
									</NativeSelect>
									<FieldError errors={field.state.meta.errors} />
								</Field>
							)}
						</form.Field>

						<form.Field name="url">
							{(field) => (
								<Field data-invalid={isInvalid(field.state.meta)}>
									<FieldLabel htmlFor="menu-url">Opens</FieldLabel>
									<InputGroup>
										<InputGroupAddon>
											<Link2 />
										</InputGroupAddon>
										<InputGroupInput
											id="menu-url"
											autoComplete="off"
											spellCheck={false}
											placeholder="/customers"
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(event) => field.handleChange(event.target.value)}
											aria-invalid={isInvalid(field.state.meta)}
										/>
										<InputGroupAddon align="inline-end">
											<DropdownMenu>
												<DropdownMenuTrigger render={<InputGroupButton size="xs" />}>
													Pages
													<ChevronDown />
												</DropdownMenuTrigger>
												<DropdownMenuContent align="end">
													<DropdownMenuGroup>
														<DropdownMenuLabel>Pages in this app</DropdownMenuLabel>
														{pages.map((page) => (
															<DropdownMenuItem
																key={page}
																onClick={() => {
																	field.handleChange(page);
																	field.handleBlur();
																}}
															>
																<span className="font-mono text-xs">{page}</span>
															</DropdownMenuItem>
														))}
													</DropdownMenuGroup>
												</DropdownMenuContent>
											</DropdownMenu>
										</InputGroupAddon>
									</InputGroup>
									{isInvalid(field.state.meta) ? (
										<FieldError errors={field.state.meta.errors} />
									) : unknownPage ? (
										<FieldDescription>
											<span className="flex items-center gap-1.5">
												<TriangleAlert className="size-3.5" />
												No page in this app has this address yet.
											</span>
										</FieldDescription>
									) : (
										<FieldDescription>
											{!url
												? "Leave empty to make a group that holds other items."
												: isExternalUrl(url)
													? "Opens another site, such as a page in the old Web Tool."
													: "Opens a page in this app."}
										</FieldDescription>
									)}
								</Field>
							)}
						</form.Field>

						<form.Field name="description">
							{(field) => (
								<Field data-invalid={isInvalid(field.state.meta)}>
									<FieldLabel htmlFor="menu-description">
										Description
										<span className="font-normal text-muted-foreground">(optional)</span>
									</FieldLabel>
									<Input
										id="menu-description"
										autoComplete="off"
										placeholder="Shown under the name in the menu"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(event) => field.handleChange(event.target.value)}
										aria-invalid={isInvalid(field.state.meta)}
									/>
									<FieldError errors={field.state.meta.errors} />
								</Field>
							)}
						</form.Field>

						<form.Field name="icon">
							{(field) => (
								<Field>
									<FieldLabel htmlFor="menu-icon">Icon</FieldLabel>
									<IconPicker
										id="menu-icon"
										value={field.state.value}
										onChange={field.handleChange}
									/>
								</Field>
							)}
						</form.Field>

						<form.Field name="visible">
							{(field) => (
								<Field orientation="horizontal">
									<FieldContent>
										<FieldLabel htmlFor="menu-visible">Show in the menu bar</FieldLabel>
										<FieldDescription>
											Hidden items stay here but are left out of the menu bar and quick find.
										</FieldDescription>
									</FieldContent>
									<Switch
										id="menu-visible"
										checked={field.state.value}
										onCheckedChange={field.handleChange}
									/>
								</Field>
							)}
						</form.Field>

						<FormError message={error} />
					</FieldGroup>
				</CardContent>
				<CardFooter>
					<div className="flex w-full flex-wrap gap-2">
						{item && node && <DeleteButton node={node} onDeleted={onDeleted} />}
						<div className="ml-auto flex gap-2">
							<Button type="button" variant="ghost" onClick={onCancel}>
								Cancel
							</Button>
							<Button type="submit" disabled={isSubmitting}>
								{isSubmitting && <Spinner />}
								{item ? "Save changes" : "Add item"}
							</Button>
						</div>
					</div>
				</CardFooter>
			</form>
		</Card>
	);
}

function DeleteButton({ node, onDeleted }: { node: MenuNode; onDeleted: () => void }) {
	const deleteItem = useDeleteMenuItem();
	const children = node.children.length;

	return (
		<AlertDialog>
			<AlertDialogTrigger render={<Button type="button" variant="ghost" />}>
				<Trash2 />
				Delete
			</AlertDialogTrigger>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Delete “{node.name}”?</AlertDialogTitle>
					<AlertDialogDescription>
						{children > 0
							? `It still holds ${children} item${children === 1 ? "" : "s"}. Move or delete them first.`
							: "It disappears from the menu bar for everyone. The page it opens is not deleted."}
					</AlertDialogDescription>
				</AlertDialogHeader>
				<FormError message={deleteItem.error?.message ?? null} />
				<AlertDialogFooter>
					<AlertDialogCancel>Keep it</AlertDialogCancel>
					<AlertDialogAction
						variant="destructive"
						disabled={children > 0 || deleteItem.isPending}
						onClick={() =>
							deleteItem.mutate(node.id, {
								onSuccess: () => {
									toast.add({ title: `Deleted “${node.name}”`, type: "success" });
									onDeleted();
								},
							})
						}
					>
						{deleteItem.isPending && <Spinner />}
						Delete
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
