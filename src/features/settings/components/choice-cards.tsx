import { CircleCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import {
	Field,
	FieldContent,
	FieldDescription,
	FieldLabel,
	FieldTitle,
} from "#/components/ui/field";
import { RadioGroup, RadioGroupItem } from "#/components/ui/radio-group";
import type { MenuLayout } from "#/lib/menu-layout";
import type { Theme } from "#/lib/theme";
import type { ToastStyle } from "#/lib/toast-style";

export type Choice<T extends string> = {
	value: T;
	label: string;
	hint: string;
	icon: LucideIcon;
	preview: ReactNode;
};

export function ChoiceCards<T extends string>({
	name,
	label,
	value,
	onValueChange,
	choices,
}: {
	name: string;
	label: string;
	value: T;
	onValueChange: (value: T) => void;
	choices: Array<Choice<T>>;
}) {
	return (
		<RadioGroup
			name={name}
			aria-label={label}
			value={value}
			onValueChange={(next) => onValueChange(next as T)}
			className="grid gap-3 sm:grid-cols-3"
		>
			{choices.map((choice) => (
				<FieldLabel key={choice.value} htmlFor={`${name}-${choice.value}`}>
					<Field orientation="horizontal">
						<FieldContent>
							<div aria-hidden="true">{choice.preview}</div>
							<FieldTitle>
								<choice.icon className="size-4 text-muted-foreground" />
								{choice.label}
							</FieldTitle>
							<FieldDescription>{choice.hint}</FieldDescription>
						</FieldContent>
						<RadioGroupItem value={choice.value} id={`${name}-${choice.value}`} />
					</Field>
				</FieldLabel>
			))}
		</RadioGroup>
	);
}

export function ThemePreview({ theme }: { theme: Theme }) {
	return (
		<div className="flex h-16 overflow-hidden rounded-lg border">
			{theme !== "dark" && <MiniWindow dark={false} />}
			{theme !== "light" && <MiniWindow dark />}
		</div>
	);
}

function MiniWindow({ dark }: { dark: boolean }) {
	return (
		<div
			className={
				dark
					? "dark flex flex-1 flex-col gap-1.5 bg-background p-2"
					: "light flex flex-1 flex-col gap-1.5 bg-background p-2"
			}
		>
			<div className="h-2 w-1/2 rounded-full bg-foreground/40" />
			<div className="h-1.5 w-3/4 rounded-full bg-muted-foreground/30" />
			<div className="h-1.5 w-2/3 rounded-full bg-muted-foreground/30" />
		</div>
	);
}

const MENU_BARS = [0, 1, 2, 3];

export function LayoutPreview({ layout }: { layout: MenuLayout }) {
	return (
		<div
			className={
				layout === "top"
					? "flex h-16 flex-col gap-1.5 overflow-hidden rounded-lg border bg-background p-1.5"
					: "flex h-16 flex-row gap-1.5 overflow-hidden rounded-lg border bg-background p-1.5"
			}
		>
			{layout === "top" ? (
				<div className="flex h-2.5 shrink-0 gap-1">
					{MENU_BARS.map((bar) => (
						<div key={bar} className="w-6 rounded-sm bg-primary/70" />
					))}
				</div>
			) : (
				<div className="flex w-8 shrink-0 flex-col gap-1">
					{MENU_BARS.map((bar) => (
						<div key={bar} className="h-2 rounded-sm bg-primary/70" />
					))}
				</div>
			)}
			<div className="grid flex-1 content-start gap-1.5 rounded-sm bg-muted/60 p-1.5">
				<div className="h-1.5 w-1/2 rounded-full bg-muted-foreground/25" />
				<div className="h-1.5 w-3/4 rounded-full bg-muted-foreground/25" />
			</div>
		</div>
	);
}

export function ToastPreview({ variant }: { variant: ToastStyle }) {
	if (variant === "pill") {
		return (
			<div className="flex h-16 items-end justify-end rounded-lg border bg-background p-2">
				<div className="flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1.5 text-background">
					<CircleCheck className="size-3.5 shrink-0" />
					<div className="h-1.5 w-12 rounded-full bg-current opacity-70" />
				</div>
			</div>
		);
	}

	return (
		<div className="flex h-16 items-center rounded-lg border bg-background p-2">
			<div
				className={
					variant === "rich"
						? "flex flex-1 items-center gap-2 rounded-md border border-toast-success-border bg-toast-success p-2 text-toast-success-foreground"
						: "flex flex-1 items-center gap-2 rounded-md border bg-popover p-2 text-popover-foreground"
				}
			>
				<CircleCheck className="size-3.5 shrink-0" />
				<div className="grid flex-1 gap-1">
					<div className="h-1.5 w-1/2 rounded-full bg-current opacity-70" />
					<div className="h-1.5 w-3/4 rounded-full bg-current opacity-40" />
				</div>
			</div>
		</div>
	);
}
