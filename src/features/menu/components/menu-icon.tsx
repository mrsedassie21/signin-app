import {
	Briefcase,
	ChartColumn,
	Cpu,
	CreditCard,
	FileText,
	Folder,
	Globe,
	Headset,
	House,
	KeyRound,
	Landmark,
	Layers,
	List,
	Package,
	Phone,
	Receipt,
	Router,
	Settings,
	Shield,
	ShoppingCart,
	Smartphone,
	Star,
	Tag,
	Truck,
	UserPlus,
	UserSearch,
	Users,
	Wallet,
	Wifi,
	Wrench,
	Zap,
} from "lucide-react";
import type { LucideIcon, LucideProps } from "lucide-react";

import type { MenuIconName } from "../types";

export const MENU_ICONS: Record<MenuIconName, LucideIcon> = {
	folder: Folder,
	house: House,
	users: Users,
	"user-plus": UserPlus,
	"user-search": UserSearch,
	wifi: Wifi,
	router: Router,
	smartphone: Smartphone,
	phone: Phone,
	"shopping-cart": ShoppingCart,
	wallet: Wallet,
	"credit-card": CreditCard,
	receipt: Receipt,
	package: Package,
	truck: Truck,
	"key-round": KeyRound,
	"chart-column": ChartColumn,
	"file-text": FileText,
	list: List,
	wrench: Wrench,
	settings: Settings,
	shield: Shield,
	briefcase: Briefcase,
	cpu: Cpu,
	landmark: Landmark,
	headset: Headset,
	globe: Globe,
	layers: Layers,
	zap: Zap,
	star: Star,
	tag: Tag,
};

export function MenuIcon({
	name,
	fallback = Folder,
	...props
}: { name: MenuIconName | null; fallback?: LucideIcon } & Omit<LucideProps, "name">) {
	const Icon = name ? MENU_ICONS[name] : fallback;

	return <Icon aria-hidden="true" {...props} />;
}
