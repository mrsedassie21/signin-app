import { useActiveMenuUrl } from "../hooks/use-active-menu-url";
import type { MenuNode } from "../types";
import { MenuIcon } from "./menu-icon";
import { MenuLink } from "./menu-link";

export function MenuList({
	nodes,
	onNavigate,
}: {
	nodes: Array<MenuNode>;
	onNavigate?: (() => void) | undefined;
}) {
	const activeUrl = useActiveMenuUrl(nodes);

	return (
		<nav aria-label="Main" className="grid gap-5 px-4 pb-6">
			{nodes.map((node) => (
				<MenuGroup key={node.id} node={node} activeUrl={activeUrl} onNavigate={onNavigate} />
			))}
		</nav>
	);
}

function MenuGroup({
	node,
	activeUrl,
	onNavigate,
}: {
	node: MenuNode;
	activeUrl: string | null;
	onNavigate?: (() => void) | undefined;
}) {
	return (
		<div className="grid gap-1">
			<p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
				<MenuIcon name={node.icon} className="size-3.5" />
				{node.name}
			</p>
			<ul className="grid gap-0.5 border-l pl-3">
				{node.url && (
					<MenuListLink node={node} active={node.url === activeUrl} onNavigate={onNavigate} />
				)}
				{node.children.map((child) =>
					child.children.length > 0 ? (
						<li key={child.id} className="py-1">
							<MenuGroup node={child} activeUrl={activeUrl} onNavigate={onNavigate} />
						</li>
					) : (
						<MenuListLink
							key={child.id}
							node={child}
							active={child.url === activeUrl}
							onNavigate={onNavigate}
						/>
					),
				)}
			</ul>
		</div>
	);
}

function MenuListLink({
	node,
	active,
	onNavigate,
}: {
	node: MenuNode;
	active: boolean;
	onNavigate?: (() => void) | undefined;
}) {
	if (!node.url) return null;

	return (
		<li>
			<MenuLink
				url={node.url}
				onClick={onNavigate}
				aria-current={active ? "page" : undefined}
				className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-muted aria-[current=page]:bg-primary/10 aria-[current=page]:font-medium aria-[current=page]:text-primary-text dark:aria-[current=page]:bg-primary/25"
			>
				<MenuIcon
					name={node.icon}
					className="size-4 text-muted-foreground in-aria-[current=page]:text-primary-text"
				/>
				{node.name}
			</MenuLink>
		</li>
	);
}
