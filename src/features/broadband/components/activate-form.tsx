import { useForm } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";

import { FormError } from "#/components/form-error";
import { Button } from "#/components/ui/button";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldLegend,
	FieldSet,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";

import { useActivateOrder } from "../api/mutations";
import { activateSchema } from "../lib/order-schema";
import type { ActivateFormValues } from "../lib/order-schema";
import type { OrderDetail } from "../types";

const isInvalid = (meta: { isTouched: boolean; isValid: boolean }) =>
	meta.isTouched && !meta.isValid;

const suggestUsername = (order: OrderDetail) =>
	`${order.customer.firstName}${order.customer.lastName}`.replace(/[^A-Za-z0-9]/g, "");

type TextFieldName = Exclude<keyof ActivateFormValues, "orderId">;

const MAC_FIELDS: Array<{ name: TextFieldName; label: string }> = [
	{ name: "smMac", label: "SM MAC address" },
	{ name: "routerMac", label: "Router MAC address" },
	{ name: "wirelessMac", label: "Wireless MAC address" },
];

export function ActivateForm({ order }: { order: OrderDetail }) {
	const activate = useActivateOrder();
	const navigate = useNavigate();

	const form = useForm({
		defaultValues: {
			orderId: order.id,
			username: suggestUsername(order),
			password: "",
			confirmPassword: "",
			smMac: "",
			routerMac: "",
			wirelessMac: "",
		} as ActivateFormValues,
		validators: { onSubmit: activateSchema },
		onSubmit: async ({ value }) => {
			await activate.mutateAsync(value);
			await navigate({
				to: "/broadband/orders/$orderId",
				params: { orderId: String(order.id) },
			});
		},
	});

	return (
		<form
			noValidate
			onSubmit={(event) => {
				event.preventDefault();
				void form.handleSubmit();
			}}
			className="grid gap-6"
		>
			<FormError message={activate.error?.message ?? null} />

			<FieldSet>
				<FieldLegend>Sign-in for the connection</FieldLegend>
				<FieldDescription>The customer’s router uses these to connect.</FieldDescription>
				<FieldGroup>
					<form.Field name="username">
						{(field) => (
							<Field data-invalid={isInvalid(field.state.meta)}>
								<FieldLabel htmlFor={field.name}>Username</FieldLabel>
								<Input
									id={field.name}
									name={field.name}
									autoComplete="off"
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(event) => field.handleChange(event.target.value)}
									aria-invalid={isInvalid(field.state.meta)}
								/>
								<FieldDescription>
									Usually the customer’s first and last name, with no spaces.
								</FieldDescription>
								<FieldError errors={field.state.meta.errors} />
							</Field>
						)}
					</form.Field>
					<div className="grid gap-6 sm:grid-cols-2">
						<form.Field name="password">
							{(field) => (
								<Field data-invalid={isInvalid(field.state.meta)}>
									<FieldLabel htmlFor={field.name}>Password</FieldLabel>
									<Input
										id={field.name}
										name={field.name}
										type="password"
										autoComplete="new-password"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(event) => field.handleChange(event.target.value)}
										aria-invalid={isInvalid(field.state.meta)}
									/>
									<FieldError errors={field.state.meta.errors} />
								</Field>
							)}
						</form.Field>
						<form.Field name="confirmPassword">
							{(field) => (
								<Field data-invalid={isInvalid(field.state.meta)}>
									<FieldLabel htmlFor={field.name}>Re-enter password</FieldLabel>
									<Input
										id={field.name}
										name={field.name}
										type="password"
										autoComplete="new-password"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(event) => field.handleChange(event.target.value)}
										aria-invalid={isInvalid(field.state.meta)}
									/>
									<FieldError errors={field.state.meta.errors} />
								</Field>
							)}
						</form.Field>
					</div>
				</FieldGroup>
			</FieldSet>

			<FieldSet>
				<FieldLegend>Equipment</FieldLegend>
				<FieldDescription>
					Optional. Each MAC address can belong to only one account.
				</FieldDescription>
				<FieldGroup>
					<div className="grid gap-6 sm:grid-cols-3">
						{MAC_FIELDS.map((mac) => (
							<form.Field key={mac.name} name={mac.name}>
								{(field) => (
									<Field data-invalid={isInvalid(field.state.meta)}>
										<FieldLabel htmlFor={field.name}>{mac.label}</FieldLabel>
										<Input
											id={field.name}
											name={field.name}
											placeholder="AA:BB:CC:DD:EE:FF"
											autoComplete="off"
											spellCheck={false}
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(event) => field.handleChange(event.target.value)}
											aria-invalid={isInvalid(field.state.meta)}
										/>
										<FieldError errors={field.state.meta.errors} />
									</Field>
								)}
							</form.Field>
						))}
					</div>
				</FieldGroup>
			</FieldSet>

			<form.Subscribe selector={(state) => state.isSubmitting}>
				{(isSubmitting) => (
					<div className="flex justify-end">
						<Button type="submit" disabled={isSubmitting}>
							{isSubmitting && <Loader2 className="animate-spin" />}
							Activate account
						</Button>
					</div>
				)}
			</form.Subscribe>
		</form>
	);
}
