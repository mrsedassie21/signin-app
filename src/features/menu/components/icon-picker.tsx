import { Ban, ChevronDown } from "lucide-react";
import { useState } from "react";

import { Button } from "#/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "#/components/ui/popover";

import { MENU_ICON_NAMES } from "../types";
import type { MenuIconName } from "../types";
import { MenuIcon } from "./menu-icon";

export function IconPicker({
	id,
	value,
	onChange,
}: {
	id: string;
	value: MenuIconName | "";
	onChange: (value: MenuIconName | "") => void;
}) {
	const [open, setOpen] = useState(false);

	function choose(icon: MenuIconName | "") {
		onChange(icon);
		setOpen(false);
	}

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger
				render={<Button id={id} type="button" variant="outline" className="justify-between" />}
			>
				<span className="flex items-center gap-2">
					{value ? <MenuIcon name={value} /> : <Ban />}
					{value || "No icon"}
				</span>
				<ChevronDown />
			</PopoverTrigger>
			<PopoverContent align="start" className="w-80">
				<div className="grid grid-cols-8 gap-1" role="listbox" aria-label="Icons">
					<Button
						type="button"
						variant={value === "" ? "secondary" : "ghost"}
						size="icon-sm"
						role="option"
						aria-selected={value === ""}
						aria-label="No icon"
						title="No icon"
						onClick={() => choose("")}
					>
						<Ban />
					</Button>
					{MENU_ICON_NAMES.map((icon) => (
						<Button
							key={icon}
							type="button"
							variant={value === icon ? "secondary" : "ghost"}
							size="icon-sm"
							role="option"
							aria-selected={value === icon}
							aria-label={icon}
							title={icon}
							onClick={() => choose(icon)}
						>
							<MenuIcon name={icon} />
						</Button>
					))}
				</div>
			</PopoverContent>
		</Popover>
	);
}
