import { Zap } from "lucide-react";

export function BrandMark() {
	return (
		<span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
			<Zap className="size-4" />
		</span>
	);
}

export function BrandName() {
	return (
		<span className="font-semibold">
			Smart <span className="text-muted-foreground">WebTool</span>
		</span>
	);
}
