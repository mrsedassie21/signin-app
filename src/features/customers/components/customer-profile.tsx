import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Ban, Copy, IdCard, Mail, Phone, Router, Smartphone, Star } from "lucide-react";
import type { ReactNode } from "react";

import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#/components/ui/card";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "#/components/ui/dialog";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia } from "#/components/ui/empty";
import { Skeleton } from "#/components/ui/skeleton";
import { toast } from "#/components/ui/toast";

import { customerQueries } from "../api/queries";
import {
	contactTypeLabel,
	customerTypeLabel,
	formatDate,
	formatPhone,
	genderLabel,
	idTypeLabel,
	initials,
} from "../lib/format";
import { PERSON } from "../types";
import type { CustomerProfile as Profile } from "../types";

export function CustomerProfile({ customer }: { customer: Profile }) {
	const photo = useQuery({
		...customerQueries.photo(customer.id),
		enabled: customer.hasPhoto,
	});
	const isPerson = customer.type === PERSON;
	const address = customer.address;
	const addressLines = [
		[address.houseNumber, address.street].filter(Boolean).join(" "),
		[
			address.building,
			address.apartment && `Apt ${address.apartment}`,
			address.floorNumber !== null && `Floor ${address.floorNumber}`,
		]
			.filter(Boolean)
			.join(", "),
		address.area,
		[address.city, customer.district].filter(Boolean).join(", "),
	].filter(Boolean);

	async function copyId() {
		await navigator.clipboard.writeText(customer.id);
		toast.add({ title: `Copied ${customer.id}`, type: "success" });
	}

	return (
		<div className="grid gap-6">
			<Card>
				<CardContent>
					<div className="flex flex-wrap items-center gap-5">
						<Avatar className="size-16">
							{photo.data && <AvatarImage src={photo.data} alt="" />}
							<AvatarFallback>{initials(customer.fullName)}</AvatarFallback>
						</Avatar>
						<div className="grid min-w-0 flex-1 gap-1">
							<div className="flex flex-wrap items-center gap-2">
								<h1 className="text-2xl font-semibold tracking-tight">{customer.fullName}</h1>
								<Badge variant="outline">{customerTypeLabel(customer.type)}</Badge>
								{customer.blacklisted && <Badge variant="destructive">Blacklisted</Badge>}
							</div>
							<p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
								<span className="font-mono text-foreground">{customer.id}</span>
								{customer.dateOfBirth && (
									<span>
										{isPerson ? "Born" : "Registered"} {formatDate(customer.dateOfBirth)}
									</span>
								)}
								<span>
									{customer.lines} active line{customer.lines === 1 ? "" : "s"}
								</span>
								{customer.createdAt && <span>Added {formatDate(customer.createdAt)}</span>}
							</p>
						</div>
						<div className="flex flex-wrap gap-2">
							<Button variant="outline" onClick={() => void copyId()}>
								<Copy />
								Copy ID
							</Button>
							<Button
								disabled={customer.blacklisted}
								nativeButton={false}
								render={<Link to="/broadband/new" search={{ customerId: customer.id }} />}
							>
								<Router />
								New broadband order
							</Button>
						</div>
					</div>
				</CardContent>
			</Card>

			{customer.blacklisted && (
				<Alert variant="destructive">
					<Ban />
					<AlertTitle>On the blacklist for non-payment</AlertTitle>
					<AlertDescription>
						This customer cannot start new service until the balance is cleared.
					</AlertDescription>
				</Alert>
			)}

			<div className="grid items-start gap-6 lg:grid-cols-3">
				<div className="grid gap-6 lg:col-span-2">
					<Card>
						<CardHeader>
							<CardTitle>Details</CardTitle>
						</CardHeader>
						<CardContent>
							<dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
								<Detail label="ID">
									{customer.idNumber
										? `${idTypeLabel(customer.idType)} · ${customer.idNumber}`
										: null}
								</Detail>
								<Detail label={isPerson ? "Date of birth" : "Registration date"}>
									{formatDate(customer.dateOfBirth)}
								</Detail>
								{isPerson && (
									<>
										<Detail label="Gender">{genderLabel(customer.gender)}</Detail>
										<Detail label="Marital status">{customer.maritalStatus}</Detail>
										<Detail label="Primary language">{customer.primaryLanguage}</Detail>
										<Detail label="Ethnicity">{customer.ethnicity}</Detail>
										<Detail label="Occupation">{customer.occupation}</Detail>
									</>
								)}
								<Detail label="Industry">{customer.industry}</Detail>
								<Detail label="Address">
									{addressLines.length > 0
										? addressLines.map((line) => (
												<span key={line} className="block">
													{line}
												</span>
											))
										: null}
								</Detail>
							</dl>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Smart lines</CardTitle>
							<CardDescription>Active mobile lines on this account.</CardDescription>
						</CardHeader>
						<CardContent>
							{customer.activeLines.length === 0 ? (
								<p className="text-sm text-muted-foreground">No active lines.</p>
							) : (
								<ul className="grid gap-2 sm:grid-cols-2">
									{customer.activeLines.map((line) => (
										<li key={line.id} className="flex items-center gap-3 rounded-xl border p-3">
											<Smartphone className="size-4 text-muted-foreground" />
											<span className="font-medium tabular-nums">
												{formatPhone(line.phoneNumber)}
											</span>
											{line.planName && (
												<span className="ml-auto text-xs text-muted-foreground">
													{line.planName}
												</span>
											)}
										</li>
									))}
								</ul>
							)}
						</CardContent>
					</Card>
				</div>

				<div className="grid gap-6">
					<Card>
						<CardHeader>
							<CardTitle>Contact</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="grid gap-3">
								{customer.contacts.length === 0 && customer.phone && (
									<ContactRow icon={<Phone />} label="Phone">
										{formatPhone(customer.phone)}
									</ContactRow>
								)}
								{customer.contacts.map((contact) => (
									<ContactRow
										key={contact.id}
										icon={<Phone />}
										label={contactTypeLabel(contact.type) ?? "Phone"}
										primary={contact.primary}
									>
										<a href={`tel:${contact.phoneNumber}`} className="hover:underline">
											{formatPhone(contact.phoneNumber)}
										</a>
									</ContactRow>
								))}
								{customer.email && (
									<ContactRow icon={<Mail />} label="Email">
										<a href={`mailto:${customer.email}`} className="break-all hover:underline">
											{customer.email}
										</a>
									</ContactRow>
								)}
								{customer.poBox && (
									<ContactRow icon={<Mail />} label="PO box">
										{customer.poBox}
									</ContactRow>
								)}
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>ID photo</CardTitle>
						</CardHeader>
						<CardContent>
							{!customer.hasPhoto ? (
								<Empty>
									<EmptyHeader>
										<EmptyMedia variant="icon">
											<IdCard />
										</EmptyMedia>
										<EmptyDescription>No ID photo on file.</EmptyDescription>
									</EmptyHeader>
								</Empty>
							) : photo.data ? (
								<Dialog>
									<DialogTrigger
										render={
											<button
												type="button"
												className="block w-full cursor-zoom-in overflow-hidden rounded-xl border"
											/>
										}
									>
										<img
											src={photo.data}
											alt={`ID of ${customer.fullName}`}
											className="aspect-video w-full bg-muted object-contain"
										/>
									</DialogTrigger>
									<DialogContent className="sm:max-w-3xl">
										<DialogTitle>ID of {customer.fullName}</DialogTitle>
										<img
											src={photo.data}
											alt={`ID of ${customer.fullName}`}
											className="w-full rounded-xl"
										/>
									</DialogContent>
								</Dialog>
							) : (
								<Skeleton className="aspect-video w-full" />
							)}
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div className="grid gap-1">
			<dt className="text-xs font-medium text-muted-foreground">{label}</dt>
			<dd className="text-sm">{children ?? <span className="text-muted-foreground">—</span>}</dd>
		</div>
	);
}

function ContactRow({
	icon,
	label,
	primary = false,
	children,
}: {
	icon: ReactNode;
	label: string;
	primary?: boolean;
	children: ReactNode;
}) {
	return (
		<div className="flex items-start gap-3">
			<span className="mt-0.5 text-muted-foreground [&_svg]:size-4">{icon}</span>
			<div className="grid min-w-0 gap-0.5">
				<span className="flex items-center gap-1 text-xs text-muted-foreground">
					{label}
					{primary && (
						<>
							<Star className="size-3 fill-current" aria-hidden="true" />
							Primary
						</>
					)}
				</span>
				<span className="text-sm font-medium tabular-nums">{children}</span>
			</div>
		</div>
	);
}
