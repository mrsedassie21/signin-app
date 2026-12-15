export const ROOT_ID = 0;

export const MENU_ICON_NAMES = [
	"folder",
	"house",
	"users",
	"user-plus",
	"user-search",
	"wifi",
	"router",
	"smartphone",
	"phone",
	"shopping-cart",
	"wallet",
	"credit-card",
	"receipt",
	"package",
	"truck",
	"key-round",
	"chart-column",
	"file-text",
	"list",
	"wrench",
	"settings",
	"shield",
	"briefcase",
	"cpu",
	"landmark",
	"headset",
	"globe",
	"layers",
	"zap",
	"star",
	"tag",
] as const;

export type MenuIconName = (typeof MENU_ICON_NAMES)[number];

export type MenuItem = {
	id: number;
	name: string;
	url: string | null;
	parentId: number;
	sort: number;
	visible: boolean;
	description: string | null;
	icon: MenuIconName | null;
};

export type MenuNode = MenuItem & { children: Array<MenuNode> };

export type MenuLinkNode = MenuNode & { url: string };
