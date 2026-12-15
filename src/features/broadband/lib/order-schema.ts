import { z } from "zod";

import { ACCOUNT_TYPE, IP_TYPES, VOICE_PLAN } from "../types";

export const DEFAULT_INSTALL_FEE = 80;

export const MAX_DEPOSIT_MONTHS = 12;

const required = (message: string) => z.string().trim().min(1, message);

export const orderSchema = z
	.object({
		customerId: required("Select a customer."),
		accountTypeId: required("Select an account type."),
		districtId: required("Select a district."),
		ctvId: required("Select a city, town or village."),
		serviceId: required("Select a broadband speed."),
		planType: z.enum(["", "prepaid", "postpaid"]),
		depositMonths: z.string(),
		ipType: z.string(),
		ipServiceId: z.string(),
		customInstallFee: z.boolean(),
		installFee: z
			.number("Enter an installation fee.")
			.min(0, "The installation fee cannot be negative.")
			.max(10_000, "The installation fee is too large."),
		discount: z.number("Enter a discount, or 0.").min(0, "The discount cannot be negative."),
		voiceEnabled: z.boolean(),
		voicePlanType: z.string(),
		voiceServiceId: z.string(),
		voiceLines: z.number().int().min(1).max(10),
		waiveVoiceDeposit: z.boolean(),
		netflixEnabled: z.boolean(),
		waiveNetflix: z.boolean(),
	})
	.superRefine((value, ctx) => {
		const issue = (path: string, message: string) =>
			ctx.addIssue({ code: "custom", path: [path], message });

		if (!value.planType) {
			issue("planType", "Choose prepaid or postpaid.");
		}

		const months = Number(value.depositMonths);

		if (
			value.depositMonths === "" ||
			!Number.isInteger(months) ||
			months < 0 ||
			months > MAX_DEPOSIT_MONTHS
		) {
			issue("depositMonths", "Choose how many months to collect.");
		} else if (value.planType === "prepaid" && months < 1) {
			issue("depositMonths", "Prepaid plans need at least 1 month of payment.");
		}

		if (!IP_TYPES.includes(value.ipType as (typeof IP_TYPES)[number])) {
			issue("ipType", "Select an IP type.");
		} else if (!value.ipServiceId) {
			issue("ipServiceId", "Select an IP amount.");
		}

		if (value.discount > value.installFee) {
			issue("discount", "The discount cannot be more than the installation fee.");
		}

		if (value.planType === "prepaid" && value.discount > 0) {
			issue("discount", "Prepaid plans cannot take a discount.");
		}

		if (value.voiceEnabled) {
			if (value.planType !== "postpaid") {
				issue("voiceEnabled", "Voice bundles are only for postpaid plans.");
			}

			if (Number(value.accountTypeId) === ACCOUNT_TYPE.staff) {
				issue("voiceEnabled", "Staff accounts cannot add a voice bundle.");
			}

			if (
				value.voicePlanType !== VOICE_PLAN.prepaid &&
				value.voicePlanType !== VOICE_PLAN.postpaid
			) {
				issue("voicePlanType", "Choose a voice plan type.");
			}

			if (!value.voiceServiceId) {
				issue("voiceServiceId", "Choose a voice bundle.");
			}
		}

		if (value.netflixEnabled && value.planType !== "postpaid") {
			issue("netflixEnabled", "Netflix is only for postpaid plans.");
		}
	});

export type OrderFormValues = z.infer<typeof orderSchema>;

export const emptyOrder = (customerId: string): OrderFormValues => ({
	customerId,
	accountTypeId: String(ACCOUNT_TYPE.regular),
	districtId: "",
	ctvId: "",
	serviceId: "",
	planType: "",
	depositMonths: "",
	ipType: "",
	ipServiceId: "",
	customInstallFee: false,
	installFee: DEFAULT_INSTALL_FEE,
	discount: 0,
	voiceEnabled: false,
	voicePlanType: "",
	voiceServiceId: "",
	voiceLines: 1,
	waiveVoiceDeposit: false,
	netflixEnabled: false,
	waiveNetflix: false,
});

const macAddress = z
	.string()
	.trim()
	.toUpperCase()
	.refine(
		(value) => value === "" || /^([0-9A-F]{2}[:-]){5}[0-9A-F]{2}$|^[0-9A-F]{12}$/.test(value),
		"Enter a MAC address like AA:BB:CC:DD:EE:FF.",
	);

export const activateSchema = z
	.object({
		orderId: z.number().int().positive(),
		username: z
			.string()
			.trim()
			.min(3, "The username must be at least 3 characters.")
			.max(64, "The username must be at most 64 characters.")
			.regex(
				/^[A-Za-z0-9._-]+$/,
				"Use letters, numbers, dots, dashes or underscores, with no spaces.",
			),
		password: z
			.string()
			.min(8, "The password must be at least 8 characters.")
			.max(128, "The password must be at most 128 characters."),
		confirmPassword: z.string(),
		smMac: macAddress,
		routerMac: macAddress,
		wirelessMac: macAddress,
	})
	.refine((value) => value.password === value.confirmPassword, {
		path: ["confirmPassword"],
		message: "The passwords do not match.",
	});

export type ActivateFormValues = z.input<typeof activateSchema>;
