import { Link } from "@tanstack/react-router";
import { UserRound } from "lucide-react";

import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";

import type { Customer } from "../types";

export function CustomerCard({
	customer,
	changeable = false,
}: {
	customer: Customer;
	changeable?: boolean;
}) {
	const details = [
		`ID ${customer.id}`,
		customer.dateOfBirth && `Born ${customer.dateOfBirth}`,
		customer.phone,
		customer.email,
	].filter(Boolean);

	return (
		<Item variant="outline">
			<ItemMedia variant="icon">
				<UserRound />
			</ItemMedia>
			<ItemContent>
				<ItemTitle>
					{customer.fullName}
					{customer.blacklisted && <Badge variant="destructive">Blacklisted</Badge>}
				</ItemTitle>
				<ItemDescription>{details.join(" · ")}</ItemDescription>
			</ItemContent>
			{changeable && (
				<ItemActions>
					<Button
						variant="outline"
						size="sm"
						nativeButton={false}
						render={<Link to="/broadband/new" search={{}} />}
					>
						Change customer
					</Button>
				</ItemActions>
			)}
		</Item>
	);
}
