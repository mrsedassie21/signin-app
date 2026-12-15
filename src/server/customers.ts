import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
	MAX_PHOTO_BYTES,
	PHOTO_PREFIX,
	customerSchema,
	digitsOnly,
} from "#/features/customers/lib/customer-schema";
import { customerSearchParams, toSearchParams } from "#/features/customers/lib/search-schema";
import { PERSON } from "#/features/customers/types";
import type { CustomerFormOptions } from "#/features/customers/types";

import { findCtv } from "./broadband-db";
import {
	findCustomerByIdNumber,
	findCustomerPhoto,
	findCustomerProfile,
	insertCustomer,
	listFormOptions,
	searchCustomers,
} from "./customer-db";
import { authMiddleware } from "./middleware";
import { validateWith } from "./validate";

const customerIdSchema = z.object({ customerId: z.string().trim().min(1).max(20) });

export const searchCustomersFn = createServerFn({ method: "GET" })
	.middleware([authMiddleware])
	.validator(validateWith(customerSearchParams))
	.handler(({ data }) => searchCustomers(toSearchParams(data)));

export const getCustomerProfileFn = createServerFn({ method: "GET" })
	.middleware([authMiddleware])
	.validator(validateWith(customerIdSchema))
	.handler(({ data }) => findCustomerProfile(data.customerId));

export const getCustomerPhotoFn = createServerFn({ method: "GET" })
	.middleware([authMiddleware])
	.validator(validateWith(customerIdSchema))
	.handler(({ data }) => findCustomerPhoto(data.customerId));

export const getCustomerFormOptionsFn = createServerFn({ method: "GET" })
	.middleware([authMiddleware])
	.handler((): CustomerFormOptions => listFormOptions());

const orNull = (value: string) => value || null;

export const createCustomerFn = createServerFn({ method: "POST" })
	.middleware([authMiddleware])
	.validator(validateWith(customerSchema))
	.handler(({ data, context }) => {
		const ctv = findCtv(Number(data.ctvId));

		if (!ctv || ctv.districtId !== Number(data.districtId)) {
			throw new Error("The city, town or village is not in the selected district.");
		}

		const existing = findCustomerByIdNumber(data.idNumber);

		if (existing) {
			throw new Error(`Customer ${existing} already uses this ID number.`);
		}

		const photo = Buffer.from(data.photo.slice(PHOTO_PREFIX.length), "base64");
		const isJpeg = photo[0] === 0xff && photo[1] === 0xd8 && photo[2] === 0xff;

		if (!isJpeg || photo.byteLength > MAX_PHOTO_BYTES) {
			throw new Error("The ID photo could not be read. Take or upload it again.");
		}

		const isPerson = data.customerType === PERSON;

		const customerId = insertCustomer({
			customerType: data.customerType,
			firstName: data.firstName,
			middleName: orNull(data.middleName),
			lastName: data.lastName,
			dateOfBirth: data.dateOfBirth,
			idType: data.idType,
			idNumber: data.idNumber.toUpperCase(),
			email: orNull(data.email),
			poBox: orNull(data.poBox),
			contacts: data.contacts.map((contact) => ({
				phoneNumber: digitsOnly(contact.phoneNumber),
				type: Number(contact.type),
				primary: contact.primary,
			})),
			ctvId: ctv.id,
			street: orNull(data.street),
			houseNumber: orNull(data.houseNumber),
			building: orNull(data.building),
			apartment: orNull(data.apartment),
			area: orNull(data.area),
			floorNumber: data.floorNumber ? Number(data.floorNumber) : null,
			gender: isPerson ? orNull(data.gender) : null,
			ethnicityId: isPerson ? orNull(data.ethnicityId) : null,
			maritalStatus: isPerson ? orNull(data.maritalStatus) : null,
			primaryLanguage: isPerson ? orNull(data.primaryLanguage) : null,
			occupation: isPerson ? orNull(data.occupation) : null,
			industryId: orNull(data.industryId),
			photo: new Uint8Array(photo),
			createdBy: context.user.id,
		});

		return { customerId };
	});
