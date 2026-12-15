import { BellRing, Monitor, Moon, PanelLeft, PanelTop, Sun } from "lucide-react";

import { Button } from "#/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldTitle } from "#/components/ui/field";
import { toast } from "#/components/ui/toast";
import { ToggleGroup, ToggleGroupItem } from "#/components/ui/toggle-group";
import { useMenuLayout } from "#/hooks/use-menu-layout";
import { useAccent, useTheme } from "#/hooks/use-theme";
import { useToastStyle } from "#/hooks/use-toast-style";
import type { MenuLayout } from "#/lib/menu-layout";
import { ACCENTS } from "#/lib/theme";
import type { Theme } from "#/lib/theme";
import { TOAST_STYLES } from "#/lib/toast-style";
import type { ToastStyle } from "#/lib/toast-style";

import { ChoiceCards, LayoutPreview, ThemePreview } from "./choice-cards";
import type { Choice } from "./choice-cards";

const MODE_CHOICES: Array<Choice<Theme>> = [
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

const MENU_CHOICES: Array<Choice<MenuLayout>> = [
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

const TOAST_LABELS: Record<ToastStyle, string> = { classic: "Classic", rich: "Rich colors" };

export function AppearanceCard() {
	const { theme, setTheme } = useTheme();
	const { accent, setAccent } = useAccent();
	const { toastStyle, setToastStyle } = useToastStyle();
	const { menuLayout, setMenuLayout } = useMenuLayout();

	function preview() {
		toast.add({
			type: "success",
			title: "Changes saved",
			description: `This is how a toast looks in the ${TOAST_LABELS[toastStyle].toLowerCase()} style.`,
		});
	}

	return (
		<section id="appearance" className="scroll-mt-8">
			<Card>
				<CardHeader>
					<CardTitle>Appearance</CardTitle>
					<CardDescription>
						The accent the app picks up, whether it runs light or dark, where the menu sits and how
						toasts look. Kept in this browser only.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<FieldGroup>
						<Field>
							<FieldTitle>Accent</FieldTitle>
							<div role="radiogroup" aria-label="Accent" className="flex flex-wrap gap-3">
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
						</Field>
						<Field>
							<FieldTitle>Mode</FieldTitle>
							<ChoiceCards
								name="mode"
								label="Mode"
								value={theme}
								onValueChange={setTheme}
								choices={MODE_CHOICES}
							/>
						</Field>
						<Field>
							<FieldTitle>Menu</FieldTitle>
							<ChoiceCards
								name="menu-layout"
								label="Menu position"
								value={menuLayout}
								onValueChange={setMenuLayout}
								choices={MENU_CHOICES}
							/>
						</Field>
						<Field>
							<FieldTitle>Toasts</FieldTitle>
							<div className="flex flex-wrap items-center gap-3">
								<ToggleGroup
									aria-label="Toast style"
									variant="outline"
									spacing={0}
									value={[toastStyle]}
									onValueChange={([next]) => next && setToastStyle(next as ToastStyle)}
								>
									{TOAST_STYLES.map((style) => (
										<ToggleGroupItem key={style} value={style}>
											{TOAST_LABELS[style]}
										</ToggleGroupItem>
									))}
								</ToggleGroup>
								<Button variant="outline" size="sm" onClick={preview}>
									<BellRing />
									Preview
								</Button>
							</div>
							<FieldDescription>Pick a style, then press Preview to see it.</FieldDescription>
						</Field>
					</FieldGroup>
				</CardContent>
			</Card>
		</section>
	);
}
