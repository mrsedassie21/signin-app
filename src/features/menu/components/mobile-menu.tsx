import { Menu } from "lucide-react";
import { useState } from "react";

import { Button } from "#/components/ui/button";
import { ScrollArea } from "#/components/ui/scroll-area";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "#/components/ui/sheet";

import type { MenuNode } from "../types";
import { MenuList } from "./menu-list";

export function MobileMenu({ nodes }: { nodes: Array<MenuNode> }) {
	const [open, setOpen] = useState(false);

	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Open menu" />}>
				<Menu />
			</SheetTrigger>
			<SheetContent side="left">
				<SheetHeader>
					<SheetTitle>Menu</SheetTitle>
					<SheetDescription>Every page you can open.</SheetDescription>
				</SheetHeader>
				<ScrollArea className="min-h-0 flex-1">
					<MenuList nodes={nodes} onNavigate={() => setOpen(false)} />
				</ScrollArea>
			</SheetContent>
		</Sheet>
	);
}
