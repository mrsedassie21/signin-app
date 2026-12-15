import smartIcon from "#/assets/smart-icon.png";

export function BrandMark() {
	return <img src={smartIcon} alt="Smart" className="size-7 shrink-0 rounded-lg" />;
}

export function BrandName() {
	return (
		<span className="font-semibold">
			Smart <span className="text-muted-foreground">WebTool</span>
		</span>
	);
}
