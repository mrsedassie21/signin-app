import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Search, UserPlus, UserSearch } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "#/components/ui/button";
import {
	Command,
	CommandDialog,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	CommandSeparator,
	CommandShortcut,
} from "#/components/ui/command";
import { Kbd, KbdGroup } from "#/components/ui/kbd";
import { Spinner } from "#/components/ui/spinner";
import { customerQueries } from "#/features/customers/api/queries";
import { formatPhone, initials } from "#/features/customers/lib/format";
import { MenuIcon } from "#/features/menu/components/menu-icon";
import { isExternalUrl, listLinks } from "#/features/menu/lib/tree";
import type { MenuNode } from "#/features/menu/types";

const MIN_CUSTOMER_QUERY = 2;

export function CommandMenu({ nodes }: { nodes: Array<MenuNode> }) {
	const navigate = useNavigate();
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState("");
	const [customerQuery, setCustomerQuery] = useState("");
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

	useEffect(() => {
		function onKeyDown(event: KeyboardEvent) {
			if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
				event.preventDefault();
				setOpen((value) => !value);
			}
		}

		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, []);

	const term = customerQuery.trim();
	const customers = useQuery({
		...customerQueries.search({ q: term }),
		enabled: open && term.length >= MIN_CUSTOMER_QUERY,
	});
	const matches = term.length >= MIN_CUSTOMER_QUERY ? (customers.data?.customers ?? []) : [];

	function changeQuery(value: string) {
		setQuery(value);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setCustomerQuery(value), 200);
	}

	function changeOpen(value: boolean) {
		setOpen(value);
		if (!value) {
			setQuery("");
			setCustomerQuery("");
		}
	}

	function go(action: () => Promise<void> | void) {
		changeOpen(false);
		void action();
	}

	function openUrl(url: string) {
		if (isExternalUrl(url)) {
			window.location.assign(url);
			return;
		}

		return navigate({ href: url });
	}

	return (
		<>
			{/* <Button
				variant="outline"
				onClick={() => setOpen(true)}
				className="w-full max-w-sm justify-between"
				aria-label="Search pages and customers"
			>
				<span className="flex items-center gap-2 text-muted-foreground">
					<Search />
					<span className="hidden sm:inline">Search pages and customers…</span>
					<span className="sm:hidden">Search…</span>
				</span>
				<KbdGroup className="hidden sm:inline-flex">
					<Kbd>Ctrl</Kbd>
					<Kbd>K</Kbd>
				</KbdGroup>
			</Button> */}

			<CommandDialog
				open={open}
				onOpenChange={changeOpen}
				title="Quick find"
				description="Jump to a page or a customer."
			>
				<Command>
					<CommandInput
						value={query}
						onValueChange={changeQuery}
						placeholder="Type a page, a customer's name, ID or phone…"
					/>
					<CommandList>
						<CommandEmpty>
							{customers.isFetching ? "Searching…" : "Nothing matches. Try fewer letters."}
						</CommandEmpty>

						{term.length >= MIN_CUSTOMER_QUERY && (
							<CommandGroup heading="Customers">
								{matches.slice(0, 6).map((customer) => (
									<CommandItem
										key={customer.id}
										value={`customer ${customer.id} ${customer.fullName}`}
										keywords={[query]}
										onSelect={() =>
											go(() =>
												navigate({
													to: "/customers/$customerId",
													params: { customerId: customer.id },
												}),
											)
										}
									>
										<span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
											{initials(customer.fullName)}
										</span>
										<span className="truncate">{customer.fullName}</span>
										<span className="truncate text-xs text-muted-foreground">
											{[customer.id, formatPhone(customer.phone)].filter(Boolean).join(" · ")}
										</span>
									</CommandItem>
								))}
								<CommandItem
									value={`search customers ${query}`}
									keywords={[query]}
									onSelect={() => go(() => navigate({ to: "/customers", search: { q: term } }))}
								>
									{customers.isFetching ? <Spinner /> : <UserSearch />}
									See all customers matching “{term}”
								</CommandItem>
							</CommandGroup>
						)}

						<CommandGroup heading="Pages">
							{listLinks(nodes).map(({ node, trail }) => (
								<CommandItem
									key={node.id}
									value={[...trail, node.name].join(" ")}
									keywords={node.description ? [node.description] : undefined}
									onSelect={() => go(() => openUrl(node.url!))}
								>
									<MenuIcon name={node.icon} />
									<span className="truncate">{node.name}</span>
									{trail.length > 0 && (
										<span className="truncate text-xs text-muted-foreground">
											{trail.join(" › ")}
										</span>
									)}
								</CommandItem>
							))}
						</CommandGroup>

						<CommandSeparator />

						<CommandGroup heading="Actions">
							<CommandItem
								value="new customer create register"
								onSelect={() => go(() => navigate({ to: "/customers/new" }))}
							>
								<UserPlus />
								New customer
								<CommandShortcut>Create</CommandShortcut>
							</CommandItem>
						</CommandGroup>
					</CommandList>
				</Command>
			</CommandDialog>
		</>
	);
}
