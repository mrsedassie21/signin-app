import { useForm, useStore } from "@tanstack/react-form";
import { Monitor, Moon, PanelLeft, PanelTop, Sun } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { FormError } from "#/components/form-error";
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
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldLabel,
	FieldLegend,
	FieldSeparator,
	FieldSet,
	FieldTitle,
} from "#/components/ui/field";
import { RadioGroup, RadioGroupItem } from "#/components/ui/radio-group";
import { Spinner } from "#/components/ui/spinner";
import { toast } from "#/components/ui/toast";
import type { Theme } from "#/lib/theme";
import { cn } from "#/lib/utils";

import { useUpdateSettings } from "../api/mutations";
import { preferencesSchema } from "../lib/settings-schema";
import type { MenuLayout, UserSettings } from "../types";

type Choice<T> = { value: T; label: string; hint: string; icon: LucideIcon };

const THEME_CHOICES: Array<Choice<Theme>> = [
	{ value: "light", label: "Light", hint: "Dark text on a light background.", icon: Sun },
	{ value: "dark", label: "Dark", hint: "Easier on the eyes at night.", icon: Moon },
	{ value: "system", label: "System", hint: "Follow this computer's setting.", icon: Monitor },
];

const LAYOUT_CHOICES: Array<Choice<MenuLayout>> = [
	{
		value: "horizontal",
		label: "Horizontal",
		hint: "Menus across the top, opening as panels.",
		icon: PanelTop,
	},
	{
		value: "vertical",
		label: "Vertical",
		hint: "Menus down the left side. Collapse it to icons with Ctrl+B.",
		icon: PanelLeft,
	},
];

const isInvalid = (meta: { isTouched: boolean; isValid: boolean }) =>
	meta.isTouched && !meta.isValid;

export function PreferencesForm({ userId, settings }: { userId: number; settings: UserSettings }) {
	const updateSettings = useUpdateSettings(userId);

	const form = useForm({
		defaultValues: {
			theme: settings.theme ?? "system",
			menuLayout: settings.menuLayout,
		},
		validators: { onSubmit: preferencesSchema },
		onSubmit: async ({ value }) => {
			await updateSettings.mutateAsync(value);
			toast.add({ title: "Settings saved", type: "success" });
		},
	});

	const isDirty = useStore(form.store, (state) => state.isDirty);
	const isSubmitting = useStore(form.store, (state) => state.isSubmitting);

	return (
		<form
			noValidate
			onSubmit={(event) => {
				event.preventDefault();
				void form.handleSubmit();
			}}
		>
			<Card>
				<CardHeader>
					<CardTitle>Preferences</CardTitle>
					<CardDescription>
						Saved to your account, so they follow you to any computer you sign in on.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="grid gap-6">
						<form.Field name="theme">
							{(field) => (
								<FieldSet>
									<FieldLegend>Theme</FieldLegend>
									<FieldDescription>How the app looks.</FieldDescription>
									<RadioGroup
										name={field.name}
										value={field.state.value}
										onValueChange={(value) => field.handleChange(value as Theme)}
										onBlur={field.handleBlur}
										className="grid gap-3 sm:grid-cols-3"
									>
										{THEME_CHOICES.map((choice) => (
											<ChoiceCard
												key={choice.value}
												id={`theme-${choice.value}`}
												choice={choice}
												invalid={isInvalid(field.state.meta)}
												preview={<ThemePreview theme={choice.value} />}
											/>
										))}
									</RadioGroup>
									{isInvalid(field.state.meta) && <FieldError errors={field.state.meta.errors} />}
								</FieldSet>
							)}
						</form.Field>

						<FieldSeparator />

						<form.Field name="menuLayout">
							{(field) => (
								<FieldSet>
									<FieldLegend>Menu layout</FieldLegend>
									<FieldDescription>Where the main menu sits on large screens.</FieldDescription>
									<RadioGroup
										name={field.name}
										value={field.state.value}
										onValueChange={(value) => field.handleChange(value as MenuLayout)}
										onBlur={field.handleBlur}
										className="grid gap-3 sm:grid-cols-2"
									>
										{LAYOUT_CHOICES.map((choice) => (
											<ChoiceCard
												key={choice.value}
												id={`menu-layout-${choice.value}`}
												choice={choice}
												invalid={isInvalid(field.state.meta)}
												preview={<LayoutPreview layout={choice.value} />}
											/>
										))}
									</RadioGroup>
									{isInvalid(field.state.meta) && <FieldError errors={field.state.meta.errors} />}
								</FieldSet>
							)}
						</form.Field>

						<FormError message={updateSettings.error?.message ?? null} />
					</div>
				</CardContent>
				<CardFooter>
					<div className="ml-auto flex gap-2">
						<Button
							type="button"
							variant="ghost"
							onClick={() => form.reset()}
							disabled={!isDirty || isSubmitting}
						>
							Undo changes
						</Button>
						<Button type="submit" disabled={!isDirty || isSubmitting}>
							{isSubmitting && <Spinner />}
							Save preferences
						</Button>
					</div>
				</CardFooter>
			</Card>
		</form>
	);
}

function ChoiceCard<T extends string>({
	id,
	choice,
	invalid,
	preview,
}: {
	id: string;
	choice: Choice<T>;
	invalid: boolean;
	preview: ReactNode;
}) {
	const Icon = choice.icon;

	return (
		<FieldLabel htmlFor={id}>
			<Field orientation="horizontal" data-invalid={invalid} className="items-start">
				<FieldContent>
					<div className="mb-2">{preview}</div>
					<FieldTitle>
						<Icon className="size-4 text-muted-foreground" />
						{choice.label}
					</FieldTitle>
					<FieldDescription>{choice.hint}</FieldDescription>
				</FieldContent>
				<RadioGroupItem value={choice.value} id={id} aria-invalid={invalid} />
			</Field>
		</FieldLabel>
	);
}

/** A tiny window in the chosen theme's own colors, whatever theme the page is in. */
function ThemePreview({ theme }: { theme: Theme }) {
	return (
		<div aria-hidden="true" className="flex h-16 overflow-hidden rounded-lg border">
			{theme === "system" ? (
				<>
					<MiniWindow scheme="light" />
					<MiniWindow scheme="dark" />
				</>
			) : (
				<MiniWindow scheme={theme} />
			)}
		</div>
	);
}

function MiniWindow({ scheme }: { scheme: "light" | "dark" }) {
	return (
		<div className={cn(scheme, "flex flex-1 flex-col gap-1.5 bg-background p-2")}>
			<div className="h-2 w-1/2 rounded-full bg-foreground/40" />
			<div className="h-1.5 w-3/4 rounded-full bg-muted-foreground/30" />
			<div className="h-1.5 w-2/3 rounded-full bg-muted-foreground/30" />
		</div>
	);
}

function LayoutPreview({ layout }: { layout: MenuLayout }) {
	const bar = "rounded-sm bg-primary/70";
	const line = "h-1.5 rounded-full bg-muted-foreground/25";

	return (
		<div
			aria-hidden="true"
			className={cn(
				"flex h-16 gap-1.5 overflow-hidden rounded-lg border bg-background p-1.5",
				layout === "horizontal" ? "flex-col" : "flex-row",
			)}
		>
			{layout === "horizontal" ? (
				<div className="flex h-2.5 shrink-0 gap-1">
					{[0, 1, 2, 3].map((index) => (
						<div key={index} className={cn(bar, "w-6")} />
					))}
				</div>
			) : (
				<div className="flex w-8 shrink-0 flex-col gap-1">
					{[0, 1, 2, 3].map((index) => (
						<div key={index} className={cn(bar, "h-2")} />
					))}
				</div>
			)}
			<div className="grid flex-1 content-start gap-1.5 rounded-sm bg-muted/60 p-1.5">
				<div className={cn(line, "w-1/2")} />
				<div className={cn(line, "w-3/4")} />
			</div>
		</div>
	);
}
