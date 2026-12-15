import { Bell, BellDot, BellRing, Monitor, Moon, PanelLeft, PanelTop, Sun } from "lucide-react";

import { Button } from "#/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#/components/ui/card";
import { FieldDescription, FieldLegend, FieldSeparator, FieldSet } from "#/components/ui/field";
import { toast } from "#/components/ui/toast";
import { useMenuLayout } from "#/hooks/use-menu-layout";
import { useAccent, useTheme } from "#/hooks/use-theme";
import { useToastStyle } from "#/hooks/use-toast-style";
import { setMenuLayout } from "#/lib/menu-layout";
import type { MenuLayout } from "#/lib/menu-layout";
import { ACCENTS, setAccent, setTheme } from "#/lib/theme";
import type { Theme } from "#/lib/theme";
import { setToastStyle } from "#/lib/toast-style";
import type { ToastStyle } from "#/lib/toast-style";

import { ChoiceCards, LayoutPreview, ThemePreview, ToastPreview } from "./choice-cards";
import type { Choice } from "./choice-cards";

const THEME_CHOICES: Array<Choice<Theme>> = [
	{
		value: "light",
		label: "Light",
		hint: "Dark text on a light background.",
		icon: Sun,
		preview: <ThemePreview theme="light" />,
	},
	{
		value: "dark",
		label: "Dark",
		hint: "Easier on the eyes at night.",
		icon: Moon,
		preview: <ThemePreview theme="dark" />,
	},
	{
		value: "system",
		label: "System",
		hint: "Follow this computer's setting.",
		icon: Monitor,
		preview: <ThemePreview theme="system" />,
	},
];

const LAYOUT_CHOICES: Array<Choice<MenuLayout>> = [
	{
		value: "top",
		label: "Top bar",
		hint: "Menus across the top, opening as panels.",
		icon: PanelTop,
		preview: <LayoutPreview layout="top" />,
	},
	{
		value: "left",
		label: "Sidebar",
		hint: "Menus down the left side. Collapse it to icons with Ctrl+B.",
		icon: PanelLeft,
		preview: <LayoutPreview layout="left" />,
	},
];

const TOAST_CHOICES: Array<Choice<ToastStyle>> = [
	{
		value: "classic",
		label: "Classic",
		hint: "Plain messages that match the rest of the app.",
		icon: Bell,
		preview: <ToastPreview variant="classic" />,
	},
	{
		value: "rich",
		label: "Rich colors",
		hint: "Green for success, red for errors.",
		icon: BellRing,
		preview: <ToastPreview variant="rich" />,
	},
	{
		value: "pill",
		label: "Pill",
		hint: "A small pill that opens up to show the details.",
		icon: BellDot,
		preview: <ToastPreview variant="pill" />,
	},
];

const TOAST_SAMPLES = [
	{
		type: "success",
		label: "Try success",
		title: "Customer saved",
		description: "Their details are up to date.",
	},
	{
		type: "info",
		label: "Try info",
		title: "A new version is ready",
		description: "Reload the page to get the latest changes.",
	},
	{
		type: "warning",
		label: "Try warning",
		title: "Your session ends soon",
		description: "You will be signed out in 5 minutes.",
	},
	{
		type: "error",
		label: "Try error",
		title: "Could not save the customer",
		description: "Check your connection and try again.",
	},
] as const;

export function PreferencesCard() {
	const { theme } = useTheme();
	const { accent } = useAccent();
	const { menuLayout } = useMenuLayout();
	const { toastStyle } = useToastStyle();

	return (
		<Card>
			<CardHeader>
				<CardTitle>Preferences</CardTitle>
				<CardDescription>
					Changes apply right away and stay in this browser, so each computer you use keeps its own.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="grid gap-6">
					<FieldSet>
						<FieldLegend>Theme</FieldLegend>
						<FieldDescription>How the app looks.</FieldDescription>
						<ChoiceCards
							name="theme"
							label="Theme"
							value={theme}
							onValueChange={setTheme}
							choices={THEME_CHOICES}
						/>
					</FieldSet>

					<FieldSeparator />

					<FieldSet>
						<FieldLegend>Colour</FieldLegend>
						<FieldDescription>
							The first keeps the original look. The rest also tint the background.
						</FieldDescription>
						<div role="radiogroup" aria-label="Colour" className="flex flex-wrap gap-3">
							{ACCENTS.map((name) => (
								<label key={name} title={name} className="cursor-pointer capitalize">
									<input
										type="radio"
										name="accent"
										value={name}
										checked={name === accent}
										onChange={() => setAccent(name)}
										className="peer sr-only"
									/>
									<span
										data-theme={name}
										className="block size-8 rounded-full bg-primary ring-2 ring-transparent ring-offset-2 ring-offset-card transition-all peer-checked:ring-primary peer-focus-visible:ring-ring hover:scale-105"
									/>
									<span className="sr-only">{name}</span>
								</label>
							))}
						</div>
					</FieldSet>

					<FieldSeparator />

					<FieldSet>
						<FieldLegend>Menu layout</FieldLegend>
						<FieldDescription>Where the main menu sits on large screens.</FieldDescription>
						<ChoiceCards
							name="menuLayout"
							label="Menu layout"
							value={menuLayout}
							onValueChange={setMenuLayout}
							choices={LAYOUT_CHOICES}
						/>
					</FieldSet>

					<FieldSeparator />

					<FieldSet>
						<FieldLegend>Toasts</FieldLegend>
						<FieldDescription>How the small messages in the corner look.</FieldDescription>
						<ChoiceCards
							name="toastStyle"
							label="Toasts"
							value={toastStyle}
							onValueChange={setToastStyle}
							choices={TOAST_CHOICES}
						/>
						<div className="flex flex-wrap gap-2">
							{TOAST_SAMPLES.map((sample) => (
								<Button
									key={sample.type}
									type="button"
									variant="outline"
									size="sm"
									onClick={() =>
										toast.add({
											type: sample.type,
											title: sample.title,
											description: sample.description,
										})
									}
								>
									{sample.label}
								</Button>
							))}
						</div>
					</FieldSet>
				</div>
			</CardContent>
		</Card>
	);
}
