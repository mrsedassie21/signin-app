import { useForm } from "@tanstack/react-form";
import type { ReactNode } from "react";

import { FormError } from "#/components/form-error";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { Spinner } from "#/components/ui/spinner";

import { confirmPasswordSchema } from "../lib/session-schema";

type Props = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	title: string;
	description: string;
	submitLabel: string;
	error: string | null;
	pending: boolean;
	onConfirm: (password: string) => void;
	children?: ReactNode;
};

const PASSWORD_ID = "confirm-password";

export function ConfirmPasswordDialog({ open, onOpenChange, title, description, ...form }: Props) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent initialFocus={() => document.getElementById(PASSWORD_ID)}>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
					<DialogDescription>{description}</DialogDescription>
				</DialogHeader>
				<PasswordForm {...form} />
			</DialogContent>
		</Dialog>
	);
}

const isInvalid = (meta: { isTouched: boolean; isValid: boolean }) =>
	meta.isTouched && !meta.isValid;

function PasswordForm({
	submitLabel,
	error,
	pending,
	onConfirm,
	children,
}: Pick<Props, "submitLabel" | "error" | "pending" | "onConfirm" | "children">) {
	const form = useForm({
		defaultValues: { password: "" },
		validators: { onSubmit: confirmPasswordSchema },
		onSubmit: ({ value }) => onConfirm(value.password),
	});

	return (
		<form
			noValidate
			onSubmit={(event) => {
				event.preventDefault();
				void form.handleSubmit();
			}}
			className="grid gap-4"
		>
			{children}
			<FormError message={error} />
			<form.Field name="password">
				{(field) => (
					<Field data-invalid={isInvalid(field.state.meta)}>
						<FieldLabel htmlFor={PASSWORD_ID}>Password</FieldLabel>
						<Input
							id={PASSWORD_ID}
							type="password"
							autoComplete="current-password"
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(event) => field.handleChange(event.target.value)}
							aria-invalid={isInvalid(field.state.meta)}
						/>
						<FieldError errors={field.state.meta.errors} />
					</Field>
				)}
			</form.Field>
			<DialogFooter>
				<DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
				<Button type="submit" variant="destructive" disabled={pending}>
					{pending && <Spinner />}
					{submitLabel}
				</Button>
			</DialogFooter>
		</form>
	);
}
