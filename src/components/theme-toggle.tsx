import { Monitor, Moon, Sun } from "lucide-react";

import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { useTheme } from "#/hooks/use-theme";
import type { Theme } from "#/lib/theme";
import { cn } from "#/lib/utils";

const OPTIONS: Array<{ value: Theme; label: string; icon: typeof Sun }> = [
	{ value: "light", label: "Light", icon: Sun },
	{ value: "dark", label: "Dark", icon: Moon },
	{ value: "system", label: "System", icon: Monitor },
];

/** Pass `value` and `onValueChange` to keep the theme somewhere other than this browser. */
export function ThemeToggle({
	className,
	value: chosen,
	onValueChange,
}: {
	className?: string;
	value?: Theme;
	onValueChange?: (theme: Theme) => void;
}) {
	const local = useTheme();
	const theme = chosen ?? local.theme;
	const setTheme = onValueChange ?? local.setTheme;

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						variant="ghost"
						size="icon"
						aria-label="Change theme"
						className={cn("relative", className)}
					/>
				}
			>
				<Sun className="scale-100 rotate-0 transition-transform dark:scale-0 dark:-rotate-90" />
				<Moon className="absolute scale-0 rotate-90 transition-transform dark:scale-100 dark:rotate-0" />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-36">
				<DropdownMenuRadioGroup value={theme} onValueChange={(value) => setTheme(value as Theme)}>
					{OPTIONS.map(({ value, label, icon: Icon }) => (
						<DropdownMenuRadioItem key={value} value={value}>
							<Icon />
							{label}
						</DropdownMenuRadioItem>
					))}
				</DropdownMenuRadioGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
