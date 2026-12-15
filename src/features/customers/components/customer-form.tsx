import { useForm, useSelector } from "@tanstack/react-form";
import type { AnyFieldApi } from "@tanstack/react-form";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Mail, Phone, Plus, Star, Trash2 } from "lucide-react";
import type { ChangeEvent, ComponentProps, ReactNode } from "react";

import { DatePicker } from "#/components/date-picker";
import { FormError } from "#/components/form-error";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#/components/ui/card";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldTitle,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "#/components/ui/input-group";
import { OptionSelect } from "#/components/option-select";
import { RadioGroup, RadioGroupItem } from "#/components/ui/radio-group";
import { Spinner } from "#/components/ui/spinner";
import { toast } from "#/components/ui/toast";

import { useCreateCustomer } from "../api/mutations";
import { customerQueries } from "../api/queries";
import { customerSchema, emptyContact, emptyCustomer, nameLabels } from "../lib/customer-schema";
import type { CustomerPrefill } from "../lib/customer-schema";
import {
	CONTACT_TYPES,
	CUSTOMER_TYPES,
	GENDERS,
	ID_TYPES,
	LANGUAGES,
	MARITAL_STATUSES,
	PERSON,
} from "../types";
import { IdPhotoInput } from "./id-photo-input";

const MAX_CONTACTS = 5;

const isInvalid = (meta: { isTouched: boolean; isValid: boolean }) =>
	meta.isTouched && !meta.isValid;

const today = () => new Date().toISOString().slice(0, 10);

type Choice = { value: string; label: string };

export function CustomerForm({ prefill }: { prefill: CustomerPrefill }) {
	const { data: options } = useSuspenseQuery(customerQueries.formOptions());
	const createCustomer = useCreateCustomer();
	const navigate = useNavigate();

	const form = useForm({
		defaultValues: emptyCustomer(prefill),
		validators: { onSubmit: customerSchema },
		onSubmit: async ({ value }) => {
			const { customerId } = await createCustomer.mutateAsync(value);
			toast.add({ title: `Customer ${customerId} created`, type: "success" });
			await navigate({ to: "/customers/$customerId", params: { customerId }, replace: true });
		},
	});

	const customerType = useSelector(form.store, (state) => state.values.customerType);
	const districtId = useSelector(form.store, (state) => state.values.districtId);
	const isSubmitting = useSelector(form.store, (state) => state.isSubmitting);

	const isPerson = customerType === PERSON;
	const labels = nameLabels(customerType);
	const ctvs = options.ctvs.filter((ctv) => String(ctv.districtId) === districtId);
	const toChoices = (list: Array<{ id: number; name: string }>): Array<Choice> =>
		list.map((item) => ({ value: String(item.id), label: item.name }));

	return (
		<form
			noValidate
			onSubmit={(event) => {
				event.preventDefault();
				void form.handleSubmit();
			}}
			className="grid items-start gap-6 lg:grid-cols-3"
		>
			<div className="grid gap-6 lg:col-span-2">
				<Card>
					<CardHeader>
						<CardTitle>Customer type</CardTitle>
						<CardDescription>This changes which details are asked for below.</CardDescription>
					</CardHeader>
					<CardContent>
						<form.Field name="customerType">
							{(field) => (
								<RadioGroup
									value={field.state.value}
									onValueChange={(value) => field.handleChange(value as typeof field.state.value)}
									className="grid gap-3 sm:grid-cols-3"
								>
									{CUSTOMER_TYPES.map((type) => (
										<FieldLabel key={type.value} htmlFor={`customer-type-${type.value}`}>
											<Field orientation="horizontal">
												<FieldContent>
													<FieldTitle>{type.label}</FieldTitle>
													<FieldDescription>{type.hint}</FieldDescription>
												</FieldContent>
												<RadioGroupItem value={type.value} id={`customer-type-${type.value}`} />
											</Field>
										</FieldLabel>
									))}
								</RadioGroup>
							)}
						</form.Field>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>{isPerson ? "Identity" : "Organization"}</CardTitle>
						<CardDescription>
							{isPerson
								? "Copy these exactly as they appear on the ID."
								: "The registered name and the people to contact."}
						</CardDescription>
					</CardHeader>
					<CardContent>
						<FieldGroup>
							<div className="grid gap-6 sm:grid-cols-3">
								<form.Field name="firstName">
									{(field) => <TextInput field={field} label={labels.first} autoComplete="off" />}
								</form.Field>
								<form.Field name="middleName">
									{(field) => <TextInput field={field} label={labels.middle} optional />}
								</form.Field>
								<form.Field name="lastName">
									{(field) => <TextInput field={field} label={labels.last} optional={!isPerson} />}
								</form.Field>
							</div>
							<div className="grid gap-6 sm:grid-cols-3">
								<form.Field name="dateOfBirth">
									{(field) => {
										const invalid = isInvalid(field.state.meta);

										return (
											<Field data-invalid={invalid}>
												<Label field={field} label={labels.date} />
												<DatePicker
													id={field.name}
													value={field.state.value}
													onBlur={field.handleBlur}
													onValueChange={field.handleChange}
													invalid={invalid}
													max={today()}
												/>
												<FieldError errors={field.state.meta.errors} />
											</Field>
										);
									}}
								</form.Field>
								<form.Field name="idType">
									{(field) => (
										<SelectInput
											field={field}
											label="ID type"
											placeholder="Select an ID"
											choices={ID_TYPES}
										/>
									)}
								</form.Field>
								<form.Field name="idNumber">
									{(field) => (
										<TextInput
											field={field}
											label="ID number"
											autoComplete="off"
											autoCapitalize="characters"
										/>
									)}
								</form.Field>
							</div>
						</FieldGroup>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Contact</CardTitle>
						<CardDescription>
							Add every number we can reach them on. The primary number is used for billing.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<FieldGroup>
							<form.Field name="contacts" mode="array">
								{(contacts) => (
									<Field data-invalid={!contacts.state.meta.isValid}>
										<FieldTitle>Phone numbers</FieldTitle>
										<ul className="grid gap-3">
											{contacts.state.value.map((contact, index) => (
												<li
													key={index}
													className="grid grid-cols-12 items-start gap-2 rounded-xl border p-3 sm:border-0 sm:p-0"
												>
													<form.Field name={`contacts[${index}].type`}>
														{(field) => (
															<div className="col-span-12 sm:col-span-3">
																<OptionSelect
																	aria-label={`Type of number ${index + 1}`}
																	value={field.state.value}
																	onValueChange={(value) =>
																		field.handleChange(value as typeof field.state.value)
																	}
																	options={CONTACT_TYPES.map((type) => ({
																		value: type.value,
																		label: type.label,
																	}))}
																/>
															</div>
														)}
													</form.Field>
													<form.Field name={`contacts[${index}].phoneNumber`}>
														{(field) => (
															<Field
																data-invalid={isInvalid(field.state.meta)}
																className="col-span-12 sm:col-span-5"
															>
																<InputGroup>
																	<InputGroupAddon>
																		<Phone />
																	</InputGroupAddon>
																	<InputGroupInput
																		aria-label={`Phone number ${index + 1}`}
																		type="tel"
																		inputMode="tel"
																		placeholder="6611234"
																		value={field.state.value}
																		onBlur={field.handleBlur}
																		onChange={(event) => field.handleChange(event.target.value)}
																		aria-invalid={isInvalid(field.state.meta)}
																	/>
																</InputGroup>
																<FieldError errors={field.state.meta.errors} />
															</Field>
														)}
													</form.Field>
													<div className="col-span-12 flex gap-2 sm:col-span-4">
														<Button
															type="button"
															variant={contact.primary ? "secondary" : "ghost"}
															aria-pressed={contact.primary}
															className="flex-1"
															onClick={() =>
																contacts.state.value.forEach((_, other) =>
																	form.setFieldValue(`contacts[${other}].primary`, other === index),
																)
															}
														>
															<Star className={contact.primary ? "fill-current" : undefined} />
															{contact.primary ? "Primary" : "Make primary"}
														</Button>
														<Button
															type="button"
															variant="ghost"
															size="icon"
															aria-label={`Remove number ${index + 1}`}
															disabled={contacts.state.value.length === 1}
															onClick={() => {
																contacts.removeValue(index);
																const rest = form.getFieldValue("contacts");
																if (rest.length > 0 && !rest.some((item) => item.primary)) {
																	form.setFieldValue("contacts[0].primary", true);
																}
															}}
														>
															<Trash2 />
														</Button>
													</div>
												</li>
											))}
										</ul>
										<FieldError errors={contacts.state.meta.errors} />
										{contacts.state.value.length < MAX_CONTACTS && (
											<div>
												<Button
													type="button"
													variant="outline"
													size="sm"
													onClick={() => contacts.pushValue(emptyContact())}
												>
													<Plus />
													Add another number
												</Button>
											</div>
										)}
									</Field>
								)}
							</form.Field>

							<div className="grid gap-6 sm:grid-cols-2">
								<form.Field name="email">
									{(field) => (
										<TextInput
											field={field}
											label="Email"
											optional
											type="email"
											autoComplete="off"
											icon={<Mail />}
										/>
									)}
								</form.Field>
								<form.Field name="poBox">
									{(field) => <TextInput field={field} label="PO box" optional />}
								</form.Field>
							</div>
						</FieldGroup>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Address</CardTitle>
						<CardDescription>Where the customer lives or the business operates.</CardDescription>
					</CardHeader>
					<CardContent>
						<FieldGroup>
							<div className="grid gap-6 sm:grid-cols-2">
								<form.Field
									name="districtId"
									listeners={{ onChange: () => form.setFieldValue("ctvId", "") }}
								>
									{(field) => (
										<SelectInput
											field={field}
											label="District"
											placeholder="Select a district"
											choices={toChoices(options.districts)}
										/>
									)}
								</form.Field>
								<form.Field name="ctvId">
									{(field) => (
										<SelectInput
											field={field}
											label="City, town or village"
											placeholder={districtId ? "Select a place" : "Choose a district first"}
											choices={toChoices(ctvs)}
											disabled={!districtId}
										/>
									)}
								</form.Field>
							</div>
							<div className="grid gap-6 sm:grid-cols-3">
								<form.Field name="street">
									{(field) => (
										<div className="sm:col-span-2">
											<TextInput field={field} label="Street" optional />
										</div>
									)}
								</form.Field>
								<form.Field name="houseNumber">
									{(field) => <TextInput field={field} label="House number" optional />}
								</form.Field>
							</div>
							<div className="grid gap-6 sm:grid-cols-4">
								<form.Field name="building">
									{(field) => <TextInput field={field} label="Building" optional />}
								</form.Field>
								<form.Field name="apartment">
									{(field) => <TextInput field={field} label="Apartment" optional />}
								</form.Field>
								<form.Field name="floorNumber">
									{(field) => (
										<TextInput field={field} label="Floor" optional inputMode="numeric" />
									)}
								</form.Field>
								<form.Field name="area">
									{(field) => <TextInput field={field} label="Area" optional />}
								</form.Field>
							</div>
						</FieldGroup>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>More about the customer</CardTitle>
						<CardDescription>All optional. Helps with reporting and marketing.</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="grid gap-6 sm:grid-cols-3">
							{isPerson && (
								<>
									<form.Field name="gender">
										{(field) => (
											<SelectInput
												field={field}
												label="Gender"
												placeholder="Not given"
												choices={GENDERS}
											/>
										)}
									</form.Field>
									<form.Field name="ethnicityId">
										{(field) => (
											<SelectInput
												field={field}
												label="Ethnicity"
												placeholder="Not given"
												choices={toChoices(options.ethnicities)}
											/>
										)}
									</form.Field>
									<form.Field name="maritalStatus">
										{(field) => (
											<SelectInput
												field={field}
												label="Marital status"
												placeholder="Not given"
												choices={MARITAL_STATUSES.map((status) => ({
													value: status,
													label: status,
												}))}
											/>
										)}
									</form.Field>
									<form.Field name="primaryLanguage">
										{(field) => (
											<SelectInput
												field={field}
												label="Primary language"
												placeholder="Not given"
												choices={LANGUAGES.map((language) => ({
													value: language,
													label: language,
												}))}
											/>
										)}
									</form.Field>
									<form.Field name="occupation">
										{(field) => <TextInput field={field} label="Occupation" optional />}
									</form.Field>
								</>
							)}
							<form.Field name="industryId">
								{(field) => (
									<SelectInput
										field={field}
										label="Industry"
										placeholder="Not given"
										choices={toChoices(options.industries)}
									/>
								)}
							</form.Field>
						</div>
					</CardContent>
				</Card>
			</div>

			<div className="grid gap-6 lg:sticky lg:top-8">
				<Card>
					<CardHeader>
						<CardTitle>ID photo</CardTitle>
						<CardDescription>Required. Make sure the name and number are readable.</CardDescription>
					</CardHeader>
					<CardContent>
						<form.Field name="photo">
							{(field) => (
								<Field data-invalid={isInvalid(field.state.meta)}>
									<IdPhotoInput
										value={field.state.value}
										invalid={isInvalid(field.state.meta)}
										onChange={field.handleChange}
										onBlur={field.handleBlur}
									/>
									<FieldError errors={field.state.meta.errors} />
								</Field>
							)}
						</form.Field>
					</CardContent>
				</Card>

				<div className="grid gap-3">
					<FormError message={createCustomer.error?.message ?? null} />
					<form.Subscribe selector={(state) => state.submissionAttempts > 0 && !state.isValid}>
						{(showHint) =>
							showHint && (
								<p className="text-sm text-destructive">
									Some details need attention. They are marked in red.
								</p>
							)
						}
					</form.Subscribe>
					<Button type="submit" size="lg" disabled={isSubmitting}>
						{isSubmitting && <Spinner />}
						Save customer
					</Button>
					<Button
						type="button"
						variant="ghost"
						nativeButton={false}
						render={<Link to="/customers" />}
					>
						Cancel
					</Button>
				</div>
			</div>
		</form>
	);
}

function Label({
	field,
	label,
	optional,
}: {
	field: AnyFieldApi;
	label: string;
	optional?: boolean | undefined;
}) {
	return (
		<FieldLabel htmlFor={field.name}>
			{label}
			{optional && <span className="font-normal text-muted-foreground">(optional)</span>}
		</FieldLabel>
	);
}

function TextInput({
	field,
	label,
	optional,
	icon,
	...props
}: {
	field: AnyFieldApi;
	label: string;
	optional?: boolean | undefined;
	icon?: ReactNode;
} & ComponentProps<"input">) {
	const invalid = isInvalid(field.state.meta);
	const inputProps = {
		id: field.name,
		name: field.name,
		value: field.state.value as string,
		onBlur: field.handleBlur,
		onChange: (event: ChangeEvent<HTMLInputElement>) => field.handleChange(event.target.value),
		"aria-invalid": invalid,
		...props,
	};

	return (
		<Field data-invalid={invalid}>
			<Label field={field} label={label} optional={optional} />
			{icon ? (
				<InputGroup>
					<InputGroupAddon>{icon}</InputGroupAddon>
					<InputGroupInput {...inputProps} />
				</InputGroup>
			) : (
				<Input {...inputProps} />
			)}
			<FieldError errors={field.state.meta.errors} />
		</Field>
	);
}

function SelectInput({
	field,
	label,
	placeholder,
	choices,
	disabled,
}: {
	field: AnyFieldApi;
	label: string;
	placeholder: string;
	choices: ReadonlyArray<Choice>;
	disabled?: boolean;
}) {
	const invalid = isInvalid(field.state.meta);

	return (
		<Field data-invalid={invalid}>
			<Label field={field} label={label} />
			<OptionSelect
				id={field.name}
				name={field.name}
				value={field.state.value as string}
				onBlur={field.handleBlur}
				onValueChange={field.handleChange}
				invalid={invalid}
				disabled={disabled}
				placeholder={placeholder}
				options={choices.map((choice) => ({ value: choice.value, label: choice.label }))}
			/>
			<FieldError errors={field.state.meta.errors} />
		</Field>
	);
}
