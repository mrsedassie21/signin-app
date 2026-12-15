import { useForm, useSelector } from "@tanstack/react-form";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";

import { FormError } from "#/components/form-error";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#/components/ui/card";
import { Checkbox } from "#/components/ui/checkbox";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldTitle,
} from "#/components/ui/field";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
	InputGroupText,
} from "#/components/ui/input-group";
import { NativeSelect, NativeSelectOption } from "#/components/ui/native-select";
import { RadioGroup, RadioGroupItem } from "#/components/ui/radio-group";
import { Separator } from "#/components/ui/separator";
import { Switch } from "#/components/ui/switch";

import { useCreateOrder } from "../api/mutations";
import { broadbandQueries } from "../api/queries";
import { formatMoney } from "../lib/format";
import {
	DEFAULT_INSTALL_FEE,
	MAX_DEPOSIT_MONTHS,
	emptyOrder,
	orderSchema,
} from "../lib/order-schema";
import { quoteOrder } from "../lib/pricing";
import { ACCOUNT_TYPE, IP_TYPES, VOICE_PLAN } from "../types";
import type { Customer } from "../types";
import { OrderSummary } from "./order-summary";

const ACCOUNT_TYPE_HINT: Record<number, string> = {
	[ACCOUNT_TYPE.regular]: "Standard speeds and pricing.",
	[ACCOUNT_TYPE.staff]: "Staff speeds. No voice bundle.",
	[ACCOUNT_TYPE.goldenCitizen]: "Senior pricing. No installation fee.",
};

const PLAN_TYPES = [
	{
		value: "postpaid",
		title: "Postpaid",
		hint: "Billed monthly. Can add voice and Netflix.",
	},
	{
		value: "prepaid",
		title: "Prepaid",
		hint: "Customer pays months up front.",
	},
] as const;

const VOICE_PLAN_LABEL = {
	[VOICE_PLAN.postpaid]: "Postpaid voice",
	[VOICE_PLAN.prepaid]: "Prepaid voice",
};

const isInvalid = (meta: { isTouched: boolean; isValid: boolean }) =>
	meta.isTouched && !meta.isValid;

const toId = (value: string) => Number(value) || 0;

export function OrderForm({ customer }: { customer: Customer }) {
	const { data: catalog } = useSuspenseQuery(broadbandQueries.catalog());
	const createOrder = useCreateOrder();
	const navigate = useNavigate();

	const form = useForm({
		defaultValues: emptyOrder(customer.id),
		validators: { onSubmit: orderSchema },
		onSubmit: async ({ value }) => {
			const { orderId } = await createOrder.mutateAsync(value);
			await navigate({
				to: "/broadband/orders/$orderId",
				params: { orderId: String(orderId) },
			});
		},
	});

	const values = useSelector(form.store, (state) => state.values);
	const isSubmitting = useSelector(form.store, (state) => state.isSubmitting);

	const accountTypeId = toId(values.accountTypeId);
	const isStaff = accountTypeId === ACCOUNT_TYPE.staff;
	const isPostpaid = values.planType === "postpaid";

	const speedsQuery = useQuery(broadbandQueries.speeds(toId(values.ctvId), accountTypeId));
	const addonsQuery = useQuery(broadbandQueries.addons(toId(values.serviceId)));

	const speeds = speedsQuery.data ?? [];
	const speed = speeds.find((s) => String(s.id) === values.serviceId) ?? null;
	const ctvs = catalog.ctvs.filter((c) => String(c.districtId) === values.districtId);
	const ipServices = catalog.ipServices.filter((ip) => ip.ipType === values.ipType);
	const ipService = ipServices.find((ip) => String(ip.id) === values.ipServiceId) ?? null;

	const voiceBundles = addonsQuery.data?.voiceBundles ?? [];
	const voicePlanTypes = [...new Set(voiceBundles.map((b) => b.planType))];
	const bundlesForPlan = voiceBundles.filter((b) => b.planType === values.voicePlanType);
	const voiceBundle = bundlesForPlan.find((b) => String(b.id) === values.voiceServiceId) ?? null;
	const netflix = addonsQuery.data?.netflix ?? null;
	const freeNetflixCards = addonsQuery.data?.freeNetflixCards ?? 0;

	const showAddons = isPostpaid && speed !== null;
	const canAddVoice = showAddons && !isStaff && voiceBundles.length > 0;

	const quote = quoteOrder({
		installFee: Number.isFinite(values.installFee) ? values.installFee : 0,
		discount: isPostpaid && Number.isFinite(values.discount) ? values.discount : 0,
		speed,
		depositMonths: Number(values.depositMonths) || 0,
		voice:
			values.voiceEnabled && voiceBundle
				? {
						name: voiceBundle.name,
						planType: voiceBundle.planType,
						price: voiceBundle.price,
						deposit: voiceBundle.deposit,
						lines: values.voiceLines,
						maxFreeLines: voiceBundle.maxFreeLines,
						waiveDeposit: values.waiveVoiceDeposit,
					}
				: null,
		netflix:
			values.netflixEnabled && netflix
				? { name: netflix.name, deposit: netflix.deposit, waived: values.waiveNetflix }
				: null,
	});

	function resetAddons() {
		form.setFieldValue("voiceEnabled", false);
		form.setFieldValue("voicePlanType", "");
		form.setFieldValue("voiceServiceId", "");
		form.setFieldValue("voiceLines", 1);
		form.setFieldValue("waiveVoiceDeposit", false);
		form.setFieldValue("netflixEnabled", false);
		form.setFieldValue("waiveNetflix", false);
	}

	function resetSpeed() {
		form.setFieldValue("serviceId", "");
		resetAddons();
	}

	function selectVoicePlan(planType: string) {
		const first = voiceBundles.find((b) => b.planType === planType);
		form.setFieldValue("voicePlanType", planType);
		form.setFieldValue("voiceServiceId", first ? String(first.id) : "");
		form.setFieldValue("voiceLines", 1);
	}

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
						<CardTitle>1. Account</CardTitle>
						<CardDescription>Who the service is for and how it is billed.</CardDescription>
					</CardHeader>
					<CardContent>
						<FieldGroup>
							<form.Field
								name="accountTypeId"
								listeners={{
									onChange: ({ value }) => {
										const golden = toId(value) === ACCOUNT_TYPE.goldenCitizen;
										form.setFieldValue("customInstallFee", golden);
										form.setFieldValue("installFee", golden ? 0 : DEFAULT_INSTALL_FEE);
										resetSpeed();
									},
								}}
							>
								{(field) => (
									<Field data-invalid={isInvalid(field.state.meta)}>
										<FieldTitle>Account type</FieldTitle>
										<RadioGroup
											value={field.state.value}
											onValueChange={(value) => field.handleChange(String(value))}
											className="grid gap-3 sm:grid-cols-3"
										>
											{catalog.accountTypes.map((type) => (
												<FieldLabel key={type.id} htmlFor={`account-type-${type.id}`}>
													<Field orientation="horizontal">
														<FieldContent>
															<FieldTitle>{type.name}</FieldTitle>
															<FieldDescription>{ACCOUNT_TYPE_HINT[type.id]}</FieldDescription>
														</FieldContent>
														<RadioGroupItem
															value={String(type.id)}
															id={`account-type-${type.id}`}
														/>
													</Field>
												</FieldLabel>
											))}
										</RadioGroup>
										<FieldError errors={field.state.meta.errors} />
									</Field>
								)}
							</form.Field>

							<form.Field
								name="planType"
								listeners={{
									onChange: ({ value }) => {
										if (value === "prepaid") {
											form.setFieldValue("discount", 0);
											resetAddons();
											if (form.getFieldValue("depositMonths") === "0") {
												form.setFieldValue("depositMonths", "");
											}
										}
									},
								}}
							>
								{(field) => (
									<Field data-invalid={isInvalid(field.state.meta)}>
										<FieldTitle>Plan</FieldTitle>
										<RadioGroup
											value={field.state.value}
											onValueChange={(value) =>
												field.handleChange(value as typeof field.state.value)
											}
											aria-invalid={isInvalid(field.state.meta)}
											className="grid gap-3 sm:grid-cols-2"
										>
											{PLAN_TYPES.map((plan) => (
												<FieldLabel key={plan.value} htmlFor={`plan-${plan.value}`}>
													<Field orientation="horizontal">
														<FieldContent>
															<FieldTitle>{plan.title}</FieldTitle>
															<FieldDescription>{plan.hint}</FieldDescription>
														</FieldContent>
														<RadioGroupItem value={plan.value} id={`plan-${plan.value}`} />
													</Field>
												</FieldLabel>
											))}
										</RadioGroup>
										<FieldError errors={field.state.meta.errors} />
									</Field>
								)}
							</form.Field>
						</FieldGroup>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>2. Location and speed</CardTitle>
						<CardDescription>Speeds depend on where the service is installed.</CardDescription>
					</CardHeader>
					<CardContent>
						<FieldGroup>
							<div className="grid gap-6 sm:grid-cols-2">
								<form.Field
									name="districtId"
									listeners={{
										onChange: () => {
											form.setFieldValue("ctvId", "");
											resetSpeed();
										},
									}}
								>
									{(field) => (
										<Field data-invalid={isInvalid(field.state.meta)}>
											<FieldLabel htmlFor={field.name}>District</FieldLabel>
											<NativeSelect
												id={field.name}
												name={field.name}
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(event) => field.handleChange(event.target.value)}
												aria-invalid={isInvalid(field.state.meta)}
												className="w-full"
											>
												<NativeSelectOption value="">Select a district</NativeSelectOption>
												{catalog.districts.map((district) => (
													<NativeSelectOption key={district.id} value={String(district.id)}>
														{district.name}
													</NativeSelectOption>
												))}
											</NativeSelect>
											<FieldError errors={field.state.meta.errors} />
										</Field>
									)}
								</form.Field>

								<form.Field name="ctvId" listeners={{ onChange: resetSpeed }}>
									{(field) => (
										<Field data-invalid={isInvalid(field.state.meta)}>
											<FieldLabel htmlFor={field.name}>City, town or village</FieldLabel>
											<NativeSelect
												id={field.name}
												name={field.name}
												value={field.state.value}
												disabled={!values.districtId}
												onBlur={field.handleBlur}
												onChange={(event) => field.handleChange(event.target.value)}
												aria-invalid={isInvalid(field.state.meta)}
												className="w-full"
											>
												<NativeSelectOption value="">
													{values.districtId ? "Select a CTV" : "Select a district first"}
												</NativeSelectOption>
												{ctvs.map((ctv) => (
													<NativeSelectOption key={ctv.id} value={String(ctv.id)}>
														{ctv.name}
													</NativeSelectOption>
												))}
											</NativeSelect>
											<FieldError errors={field.state.meta.errors} />
										</Field>
									)}
								</form.Field>
							</div>

							<form.Field name="serviceId" listeners={{ onChange: resetAddons }}>
								{(field) => (
									<Field data-invalid={isInvalid(field.state.meta)}>
										<FieldLabel htmlFor={field.name}>Broadband speed</FieldLabel>
										<NativeSelect
											id={field.name}
											name={field.name}
											value={field.state.value}
											disabled={!values.ctvId || speedsQuery.isPending}
											onBlur={field.handleBlur}
											onChange={(event) => field.handleChange(event.target.value)}
											aria-invalid={isInvalid(field.state.meta)}
											className="w-full"
										>
											<NativeSelectOption value="">
												{!values.ctvId
													? "Select a location first"
													: speedsQuery.isFetching
														? "Loading speeds…"
														: speeds.length
															? "Select a speed"
															: "No speeds offered here"}
											</NativeSelectOption>
											{speeds.map((s) => (
												<NativeSelectOption key={s.id} value={String(s.id)}>
													{s.name} · {formatMoney(s.price)}/mo{s.provider ? ` · ${s.provider}` : ""}
												</NativeSelectOption>
											))}
										</NativeSelect>
										<FieldError errors={field.state.meta.errors} />
									</Field>
								)}
							</form.Field>
						</FieldGroup>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>3. Charges</CardTitle>
						<CardDescription>What the customer pays before installation.</CardDescription>
					</CardHeader>
					<CardContent>
						<FieldGroup>
							<form.Field name="depositMonths">
								{(field) => (
									<Field data-invalid={isInvalid(field.state.meta)}>
										<FieldLabel htmlFor={field.name}>
											{values.planType === "prepaid" ? "Months paid up front" : "Broadband deposit"}
										</FieldLabel>
										<NativeSelect
											id={field.name}
											name={field.name}
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(event) => field.handleChange(event.target.value)}
											aria-invalid={isInvalid(field.state.meta)}
											className="w-full"
										>
											<NativeSelectOption value="">Select months</NativeSelectOption>
											{values.planType !== "prepaid" && (
												<NativeSelectOption value="0">No deposit</NativeSelectOption>
											)}
											{Array.from({ length: MAX_DEPOSIT_MONTHS }, (_, i) => i + 1).map((months) => (
												<NativeSelectOption key={months} value={String(months)}>
													{months} {months === 1 ? "month" : "months"}
													{speed ? ` · ${formatMoney(speed.price * months)}` : ""}
												</NativeSelectOption>
											))}
										</NativeSelect>
										<FieldError errors={field.state.meta.errors} />
									</Field>
								)}
							</form.Field>

							<div className="grid gap-6 sm:grid-cols-2">
								<form.Field name="installFee">
									{(field) => (
										<Field data-invalid={isInvalid(field.state.meta)}>
											<FieldLabel htmlFor={field.name}>Installation fee</FieldLabel>
											<MoneyInput
												id={field.name}
												value={field.state.value}
												readOnly={!values.customInstallFee}
												invalid={isInvalid(field.state.meta)}
												onBlur={field.handleBlur}
												onChange={field.handleChange}
											/>
											<FieldDescription>
												{values.customInstallFee
													? "Before GST."
													: "Before GST. Tick custom installation fee to change it."}
											</FieldDescription>
											<FieldError errors={field.state.meta.errors} />
										</Field>
									)}
								</form.Field>

								{isPostpaid && (
									<form.Field name="discount">
										{(field) => (
											<Field data-invalid={isInvalid(field.state.meta)}>
												<FieldLabel htmlFor={field.name}>Discount</FieldLabel>
												<MoneyInput
													id={field.name}
													value={field.state.value}
													invalid={isInvalid(field.state.meta)}
													onBlur={field.handleBlur}
													onChange={field.handleChange}
												/>
												<FieldDescription>Taken off the installation fee.</FieldDescription>
												<FieldError errors={field.state.meta.errors} />
											</Field>
										)}
									</form.Field>
								)}
							</div>

							<form.Field
								name="customInstallFee"
								listeners={{
									onChange: ({ value }) => {
										if (!value) form.setFieldValue("installFee", DEFAULT_INSTALL_FEE);
									},
								}}
							>
								{(field) => (
									<Field orientation="horizontal">
										<Checkbox
											id={field.name}
											checked={field.state.value}
											onCheckedChange={(checked) => field.handleChange(checked)}
										/>
										<FieldLabel htmlFor={field.name}>Custom installation fee</FieldLabel>
									</Field>
								)}
							</form.Field>
						</FieldGroup>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>4. Extras</CardTitle>
						<CardDescription>IP address, and voice or Netflix on postpaid plans.</CardDescription>
					</CardHeader>
					<CardContent>
						<FieldGroup>
							<div className="grid gap-6 sm:grid-cols-2">
								<form.Field
									name="ipType"
									listeners={{
										onChange: ({ value }) => {
											const options = catalog.ipServices.filter((ip) => ip.ipType === value);
											form.setFieldValue(
												"ipServiceId",
												options.length === 1 ? String(options[0].id) : "",
											);
										},
									}}
								>
									{(field) => (
										<Field data-invalid={isInvalid(field.state.meta)}>
											<FieldLabel htmlFor={field.name}>IP type</FieldLabel>
											<NativeSelect
												id={field.name}
												name={field.name}
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(event) => field.handleChange(event.target.value)}
												aria-invalid={isInvalid(field.state.meta)}
												className="w-full"
											>
												<NativeSelectOption value="">Select an IP type</NativeSelectOption>
												{IP_TYPES.map((type) => (
													<NativeSelectOption key={type} value={type}>
														{type}
													</NativeSelectOption>
												))}
											</NativeSelect>
											<FieldError errors={field.state.meta.errors} />
										</Field>
									)}
								</form.Field>

								<form.Field name="ipServiceId">
									{(field) => (
										<Field data-invalid={isInvalid(field.state.meta)}>
											<FieldLabel htmlFor={field.name}>IP amount</FieldLabel>
											<NativeSelect
												id={field.name}
												name={field.name}
												value={field.state.value}
												disabled={!values.ipType}
												onBlur={field.handleBlur}
												onChange={(event) => field.handleChange(event.target.value)}
												aria-invalid={isInvalid(field.state.meta)}
												className="w-full"
											>
												<NativeSelectOption value="">
													{values.ipType ? "Select an amount" : "Select an IP type first"}
												</NativeSelectOption>
												{ipServices.map((ip) => (
													<NativeSelectOption key={ip.id} value={String(ip.id)}>
														{ip.name}
														{ip.price > 0 ? ` · ${formatMoney(ip.price)}/mo` : " · Free"}
													</NativeSelectOption>
												))}
											</NativeSelect>
											<FieldError errors={field.state.meta.errors} />
										</Field>
									)}
								</form.Field>
							</div>

							{showAddons && <Separator />}

							{showAddons && !canAddVoice && (
								<FieldDescription>
									{isStaff
										? "Staff accounts cannot add a voice bundle."
										: addonsQuery.isPending
											? "Checking for voice bundles…"
											: "No voice bundle is offered with this speed."}
								</FieldDescription>
							)}

							{canAddVoice && (
								<form.Field
									name="voiceEnabled"
									listeners={{
										onChange: ({ value }) => {
											if (value && voicePlanTypes.length === 1) {
												selectVoicePlan(voicePlanTypes[0]);
											}
											if (!value) {
												form.setFieldValue("voicePlanType", "");
												form.setFieldValue("voiceServiceId", "");
												form.setFieldValue("voiceLines", 1);
												form.setFieldValue("waiveVoiceDeposit", false);
											}
										},
									}}
								>
									{(field) => (
										<Field orientation="horizontal" data-invalid={isInvalid(field.state.meta)}>
											<FieldContent>
												<FieldLabel htmlFor={field.name}>Add a voice bundle</FieldLabel>
												<FieldDescription>
													A phone line that comes with the broadband.
												</FieldDescription>
												<FieldError errors={field.state.meta.errors} />
											</FieldContent>
											<Switch
												id={field.name}
												checked={field.state.value}
												onCheckedChange={(checked) => field.handleChange(checked)}
											/>
										</Field>
									)}
								</form.Field>
							)}

							{canAddVoice && values.voiceEnabled && (
								<div className="grid gap-6 sm:grid-cols-2">
									<form.Field name="voicePlanType">
										{(field) => (
											<Field data-invalid={isInvalid(field.state.meta)}>
												<FieldLabel htmlFor={field.name}>Voice plan</FieldLabel>
												<NativeSelect
													id={field.name}
													name={field.name}
													value={field.state.value}
													onBlur={field.handleBlur}
													onChange={(event) => selectVoicePlan(event.target.value)}
													aria-invalid={isInvalid(field.state.meta)}
													className="w-full"
												>
													<NativeSelectOption value="">Select a voice plan</NativeSelectOption>
													{voicePlanTypes.map((planType) => (
														<NativeSelectOption key={planType} value={planType}>
															{VOICE_PLAN_LABEL[planType]}
														</NativeSelectOption>
													))}
												</NativeSelect>
												<FieldError errors={field.state.meta.errors} />
											</Field>
										)}
									</form.Field>

									<form.Field
										name="voiceServiceId"
										listeners={{
											onChange: ({ value }) => {
												const next = bundlesForPlan.find((b) => String(b.id) === value);
												if (next && form.getFieldValue("voiceLines") > next.maxLines) {
													form.setFieldValue("voiceLines", next.maxLines);
												}
											},
										}}
									>
										{(field) => (
											<Field data-invalid={isInvalid(field.state.meta)}>
												<FieldLabel htmlFor={field.name}>Voice bundle</FieldLabel>
												<NativeSelect
													id={field.name}
													name={field.name}
													value={field.state.value}
													disabled={bundlesForPlan.length === 0}
													onBlur={field.handleBlur}
													onChange={(event) => field.handleChange(event.target.value)}
													aria-invalid={isInvalid(field.state.meta)}
													className="w-full"
												>
													<NativeSelectOption value="">Select a bundle</NativeSelectOption>
													{bundlesForPlan.map((b) => (
														<NativeSelectOption key={b.id} value={String(b.id)}>
															{b.name} · {formatMoney(b.price)}
														</NativeSelectOption>
													))}
												</NativeSelect>
												<FieldError errors={field.state.meta.errors} />
											</Field>
										)}
									</form.Field>

									{voiceBundle?.planType === VOICE_PLAN.postpaid && voiceBundle.maxLines > 1 && (
										<form.Field name="voiceLines">
											{(field) => (
												<Field>
													<FieldLabel htmlFor={field.name}>Voice lines</FieldLabel>
													<NativeSelect
														id={field.name}
														name={field.name}
														value={String(field.state.value)}
														onBlur={field.handleBlur}
														onChange={(event) => field.handleChange(Number(event.target.value))}
														className="w-full"
													>
														{Array.from({ length: voiceBundle.maxLines }, (_, i) => i + 1).map(
															(lines) => (
																<NativeSelectOption key={lines} value={String(lines)}>
																	{lines} {lines === 1 ? "line" : "lines"}
																</NativeSelectOption>
															),
														)}
													</NativeSelect>
													{voiceBundle.maxFreeLines ? (
														<FieldDescription>
															The first{" "}
															{voiceBundle.maxFreeLines === 1
																? "line is"
																: `${voiceBundle.maxFreeLines} lines are`}{" "}
															free.
														</FieldDescription>
													) : null}
												</Field>
											)}
										</form.Field>
									)}

									{voiceBundle?.planType === VOICE_PLAN.postpaid && voiceBundle.deposit > 0 && (
										<form.Field name="waiveVoiceDeposit">
											{(field) => (
												<Field orientation="horizontal" className="self-end">
													<Checkbox
														id={field.name}
														checked={field.state.value}
														onCheckedChange={(checked) => field.handleChange(checked)}
													/>
													<FieldLabel htmlFor={field.name}>
														Waive the {formatMoney(voiceBundle.deposit)} voice deposit
													</FieldLabel>
												</Field>
											)}
										</form.Field>
									)}
								</div>
							)}

							{showAddons && netflix && <Separator />}

							{showAddons && netflix && (
								<form.Field
									name="netflixEnabled"
									listeners={{
										onChange: ({ value }) => {
											if (!value) form.setFieldValue("waiveNetflix", false);
										},
									}}
								>
									{(field) => (
										<Field orientation="horizontal" data-invalid={isInvalid(field.state.meta)}>
											<FieldContent>
												<FieldLabel htmlFor={field.name}>Add {netflix.name}</FieldLabel>
												<FieldDescription>
													{freeNetflixCards > 0
														? `${formatMoney(netflix.deposit)} deposit. ${freeNetflixCards} billing ${freeNetflixCards === 1 ? "card" : "cards"} free.`
														: "No free billing cards are left to set up Netflix."}
												</FieldDescription>
												<FieldError errors={field.state.meta.errors} />
											</FieldContent>
											<Switch
												id={field.name}
												checked={field.state.value}
												disabled={freeNetflixCards < 1}
												onCheckedChange={(checked) => field.handleChange(checked)}
											/>
										</Field>
									)}
								</form.Field>
							)}

							{showAddons && netflix && values.netflixEnabled && (
								<form.Field name="waiveNetflix">
									{(field) => (
										<Field orientation="horizontal">
											<Checkbox
												id={field.name}
												checked={field.state.value}
												onCheckedChange={(checked) => field.handleChange(checked)}
											/>
											<FieldLabel htmlFor={field.name}>Waive the Netflix deposit</FieldLabel>
										</Field>
									)}
								</form.Field>
							)}
						</FieldGroup>
					</CardContent>
				</Card>
			</div>

			<div className="grid gap-4 lg:sticky lg:top-6">
				<OrderSummary
					quote={quote}
					depositLabel={
						values.planType === "prepaid"
							? `Prepaid months (${quote.lines[1]?.quantity ?? 0})`
							: `Broadband deposit (${quote.lines[1]?.quantity ?? 0} mo)`
					}
					monthly={speed ? { speed: speed.price, ip: ipService?.price ?? 0 } : null}
					footer={
						<Button type="submit" className="w-full" disabled={isSubmitting}>
							{isSubmitting && <Loader2 className="animate-spin" />}
							Create order
						</Button>
					}
				/>
				<FormError message={createOrder.error?.message ?? null} />
			</div>
		</form>
	);
}

function MoneyInput({
	id,
	value,
	invalid,
	readOnly,
	onBlur,
	onChange,
}: {
	id: string;
	value: number;
	invalid: boolean;
	readOnly?: boolean;
	onBlur: () => void;
	onChange: (value: number) => void;
}) {
	return (
		<InputGroup>
			<InputGroupAddon>
				<InputGroupText>$</InputGroupText>
			</InputGroupAddon>
			<InputGroupInput
				id={id}
				name={id}
				type="number"
				inputMode="decimal"
				min={0}
				step="0.01"
				value={Number.isNaN(value) ? "" : value}
				readOnly={readOnly}
				aria-invalid={invalid}
				onBlur={onBlur}
				onChange={(event) => onChange(event.target.valueAsNumber)}
			/>
		</InputGroup>
	);
}
