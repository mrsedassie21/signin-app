import { useForm, useSelector } from "@tanstack/react-form";
import { ChevronDown, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Card, CardContent } from "#/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "#/components/ui/collapsible";
import { Field, FieldError, FieldLabel } from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "#/components/ui/input-group";
import { Kbd } from "#/components/ui/kbd";
import { Spinner } from "#/components/ui/spinner";

import {
	FIELD_KEYS,
	hasCriteria,
	searchFormSchema,
	toFormValues,
	toSearchParams,
	usesFieldSearch,
} from "../lib/search-schema";
import type { CustomerSearchParams } from "../lib/search-schema";

const FIELDS = [
	{ name: "firstName", label: "First name", placeholder: "e.g. John" },
	{ name: "middleName", label: "Middle name", placeholder: "e.g. Alexander" },
	{ name: "lastName", label: "Last name", placeholder: "e.g. Doe" },
	{ name: "phone", label: "Smart number", placeholder: "e.g. 6611234", inputMode: "numeric" },
	{ name: "customerId", label: "Customer ID", placeholder: "e.g. PR1234" },
	{ name: "contact", label: "Contact number", placeholder: "e.g. 280 1000", inputMode: "tel" },
	{ name: "account", label: "Dedint account", placeholder: "e.g. 9001234", inputMode: "numeric" },
] as const satisfies ReadonlyArray<{
	name: (typeof FIELD_KEYS)[number];
	label: string;
	placeholder: string;
	inputMode?: "numeric" | "tel";
}>;

const isInvalid = (meta: { isTouched: boolean; isValid: boolean }) =>
	meta.isTouched && !meta.isValid;

const isTyping = (target: EventTarget | null) =>
	target instanceof HTMLElement &&
	(target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

export function CustomerSearchForm({
	params,
	searching,
	onSearch,
}: {
	params: CustomerSearchParams;
	searching: boolean;
	onSearch: (params: CustomerSearchParams) => void;
}) {
	const [showFields, setShowFields] = useState(() => usesFieldSearch(params));
	const quickInput = useRef<HTMLInputElement>(null);

	const form = useForm({
		defaultValues: toFormValues(params),
		validators: { onChange: searchFormSchema, onSubmit: searchFormSchema },
		listeners: {
			onChangeDebounceMs: 250,
			onChange: ({ formApi }) => {
				if (formApi.state.isValid) onSearch(toSearchParams(formApi.state.values));
			},
		},
		onSubmit: ({ value }) => onSearch(toSearchParams(value)),
	});

	const values = useSelector(form.store, (state) => state.values);
	const activeFields = FIELD_KEYS.filter((key) => values[key].trim()).length;

	useEffect(() => {
		function onKeyDown(event: KeyboardEvent) {
			if (event.key === "/" && !isTyping(event.target)) {
				event.preventDefault();
				quickInput.current?.focus();
			}
		}

		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, []);

	function clear() {
		form.reset(toFormValues({}));
		onSearch({});
		quickInput.current?.focus();
	}

	return (
		<Card>
			<CardContent>
				<form
					role="search"
					noValidate
					onSubmit={(event) => {
						event.preventDefault();
						void form.handleSubmit();
					}}
					className="grid gap-4"
				>
					<form.Field name="q">
						{(field) => (
							<Field data-invalid={isInvalid(field.state.meta)}>
								<FieldLabel htmlFor={field.name} className="sr-only">
									Search customers
								</FieldLabel>
								<InputGroup className="h-11">
									<InputGroupAddon>
										<Search />
									</InputGroupAddon>
									<InputGroupInput
										ref={quickInput}
										id={field.name}
										name={field.name}
										type="search"
										autoComplete="off"
										autoFocus
										placeholder="Search by name, customer ID, phone or Dedint account"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(event) => field.handleChange(event.target.value)}
										aria-invalid={isInvalid(field.state.meta)}
									/>
									<InputGroupAddon align="inline-end">
										{searching ? <Spinner /> : <Kbd>/</Kbd>}
									</InputGroupAddon>
								</InputGroup>
								<FieldError errors={field.state.meta.errors} />
							</Field>
						)}
					</form.Field>

					<Collapsible open={showFields} onOpenChange={setShowFields}>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<CollapsibleTrigger render={<Button type="button" variant="ghost" size="sm" />}>
								<ChevronDown
									className={
										showFields ? "rotate-180 transition-transform" : "transition-transform"
									}
								/>
								Search by field
								{activeFields > 0 && <Badge variant="secondary">{activeFields}</Badge>}
							</CollapsibleTrigger>
							{hasCriteria(values) && (
								<Button type="button" variant="ghost" size="sm" onClick={clear}>
									<X />
									Clear
								</Button>
							)}
						</div>
						<CollapsibleContent>
							<div className="grid gap-4 pt-4 sm:grid-cols-2 lg:grid-cols-4">
								{FIELDS.map((input) => (
									<form.Field key={input.name} name={input.name}>
										{(field) => (
											<Field data-invalid={isInvalid(field.state.meta)}>
												<FieldLabel htmlFor={field.name}>{input.label}</FieldLabel>
												<Input
													id={field.name}
													name={field.name}
													autoComplete="off"
													inputMode={"inputMode" in input ? input.inputMode : undefined}
													placeholder={input.placeholder}
													value={field.state.value}
													onBlur={field.handleBlur}
													onChange={(event) => field.handleChange(event.target.value)}
													aria-invalid={isInvalid(field.state.meta)}
												/>
												<FieldError errors={field.state.meta.errors} />
											</Field>
										)}
									</form.Field>
								))}
							</div>
						</CollapsibleContent>
					</Collapsible>

					<button type="submit" hidden>
						Search
					</button>
				</form>
			</CardContent>
		</Card>
	);
}
