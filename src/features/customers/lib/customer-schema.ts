import { z } from "zod";

import { ID_TYPES, PERSON } from "../types";

export const PHOTO_PREFIX = "data:image/jpeg;base64,";

export const MAX_PHOTO_BYTES = 3 * 1024 * 1024;

const PHONE_LENGTHS = [7, 10, 11];

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`);

export const digitsOnly = (value: string) => value.replace(/[\s()+-]/g, "");

const contactSchema = z.object({
	type: z.enum(["1", "2", "3"]),
	phoneNumber: z.string().trim(),
	primary: z.boolean(),
});

export type ContactValues = z.infer<typeof contactSchema>;

export function photoBytes(photo: string) {
	return Math.floor(((photo.length - PHOTO_PREFIX.length) * 3) / 4);
}

export function nameLabels(customerType: string) {
	if (customerType === PERSON) {
		return {
			first: "First name",
			middle: "Middle name",
			last: "Last name",
			date: "Date of birth",
		};
	}

	return {
		first: customerType === "2" ? "Office name" : "Company name",
		middle: "Primary contact",
		last: "Secondary contact",
		date: "Registration date",
	};
}

export const customerSchema = z
	.object({
		customerType: z.enum(["0", "1", "2"]),
		photo: z.string(),
		firstName: text(60),
		middleName: text(60),
		lastName: text(60),
		dateOfBirth: z.string().trim(),
		idType: z.string(),
		idNumber: text(30),
		email: text(120),
		poBox: text(50),
		contacts: z.array(contactSchema),
		districtId: z.string(),
		ctvId: z.string(),
		street: text(100),
		houseNumber: text(20),
		building: text(60),
		apartment: text(20),
		area: text(60),
		floorNumber: text(4),
		gender: z.string(),
		ethnicityId: z.string(),
		maritalStatus: z.string(),
		primaryLanguage: z.string(),
		occupation: text(60),
		industryId: z.string(),
	})
	.superRefine((value, ctx) => {
		const issue = (path: Array<string | number>, message: string) =>
			ctx.addIssue({ code: "custom", path, message });

		const isPerson = value.customerType === PERSON;
		const labels = nameLabels(value.customerType);
		const lettersOnly = /^\p{L}[\p{L}\s'.-]*$/u;

		if (!value.photo) {
			issue(["photo"], "Add a photo of the customer's ID.");
		} else if (!value.photo.startsWith(PHOTO_PREFIX)) {
			issue(["photo"], "The ID photo must be an image.");
		} else if (photoBytes(value.photo) > MAX_PHOTO_BYTES) {
			issue(["photo"], "The ID photo is too large. Use one under 3 MB.");
		}

		if (!value.firstName) {
			issue(["firstName"], `Enter the ${labels.first.toLowerCase()}.`);
		}

		if (isPerson) {
			if (!value.lastName) issue(["lastName"], "Enter the last name.");

			for (const key of ["firstName", "middleName", "lastName"] as const) {
				if (value[key] && !lettersOnly.test(value[key])) {
					issue([key], "Use letters only.");
				}
			}
		}

		if (!value.dateOfBirth) {
			issue(["dateOfBirth"], `Enter the ${labels.date.toLowerCase()}.`);
		} else {
			const date = new Date(`${value.dateOfBirth}T00:00:00`);

			if (!/^\d{4}-\d{2}-\d{2}$/.test(value.dateOfBirth) || Number.isNaN(date.getTime())) {
				issue(["dateOfBirth"], "Enter a valid date.");
			} else if (date.getTime() > Date.now()) {
				issue(["dateOfBirth"], "The date cannot be in the future.");
			} else if (date.getFullYear() < 1900) {
				issue(["dateOfBirth"], "Enter a date after 1900.");
			}
		}

		if (!ID_TYPES.some((type) => type.value === value.idType)) {
			issue(["idType"], "Select an ID type.");
		}

		if (!value.idNumber) {
			issue(["idNumber"], "Enter the ID number.");
		} else if (!/^[A-Za-z0-9]+$/.test(value.idNumber)) {
			issue(["idNumber"], "ID numbers use letters and numbers only.");
		}

		if (value.email && !z.email().safeParse(value.email).success) {
			issue(["email"], "Enter a valid email address, like name@example.com.");
		}

		if (value.contacts.length === 0) {
			issue(["contacts"], "Add at least one phone number.");
		}

		const seen = new Set<string>();

		value.contacts.forEach((contact, index) => {
			const digits = digitsOnly(contact.phoneNumber);

			if (!digits) {
				issue(["contacts", index, "phoneNumber"], "Enter a phone number.");
			} else if (!/^\d+$/.test(digits)) {
				issue(["contacts", index, "phoneNumber"], "Use digits only.");
			} else if (!PHONE_LENGTHS.includes(digits.length)) {
				issue(["contacts", index, "phoneNumber"], "Phone numbers have 7, 10 or 11 digits.");
			} else if (seen.has(digits)) {
				issue(["contacts", index, "phoneNumber"], "This number is already listed.");
			}

			seen.add(digits);
		});

		if (!value.districtId) issue(["districtId"], "Select a district.");
		if (!value.ctvId) issue(["ctvId"], "Select a city, town or village.");

		if (value.floorNumber && !/^\d+$/.test(value.floorNumber)) {
			issue(["floorNumber"], "Floor numbers are whole numbers.");
		}

		if (value.apartment && !/^[A-Za-z0-9 ]+$/.test(value.apartment)) {
			issue(["apartment"], "Use letters and numbers only.");
		}
	});

export type CustomerFormValues = z.infer<typeof customerSchema>;

export type CustomerPrefill = {
	firstName?: string | undefined;
	middleName?: string | undefined;
	lastName?: string | undefined;
	contact?: string | undefined;
};

export function emptyContact(primary = false): ContactValues {
	return { type: "1", phoneNumber: "", primary };
}

export function emptyCustomer(prefill: CustomerPrefill = {}): CustomerFormValues {
	return {
		customerType: PERSON,
		photo: "",
		firstName: prefill.firstName ?? "",
		middleName: prefill.middleName ?? "",
		lastName: prefill.lastName ?? "",
		dateOfBirth: "",
		idType: "",
		idNumber: "",
		email: "",
		poBox: "",
		contacts: [{ ...emptyContact(true), phoneNumber: prefill.contact ?? "" }],
		districtId: "",
		ctvId: "",
		street: "",
		houseNumber: "",
		building: "",
		apartment: "",
		area: "",
		floorNumber: "",
		gender: "",
		ethnicityId: "",
		maritalStatus: "",
		primaryLanguage: "",
		occupation: "",
		industryId: "",
	};
}
