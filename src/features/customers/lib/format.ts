import { CONTACT_TYPES, CUSTOMER_TYPES, GENDERS, ID_TYPES } from "../types";
import type { CustomerTypeCode } from "../types";

export function initials(name: string) {
	const words = name.trim().split(/\s+/).filter(Boolean);
	const first = words[0]?.[0] ?? "";
	const last = words.length > 1 ? (words.at(-1)?.[0] ?? "") : "";

	return `${first}${last}`.toUpperCase() || "?";
}

const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export function formatDate(isoDate: string | null) {
	if (!isoDate) return null;

	const parsed = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
	return Number.isNaN(parsed.getTime()) ? isoDate : date.format(parsed);
}

export function formatPhone(phone: string | null) {
	if (!phone) return null;

	const digits = phone.replace(/\D/g, "");
	if (digits.length === 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
	if (digits.length === 10) return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;

	return phone;
}

const labelOf = <T extends { value: string; label: string }>(
	options: ReadonlyArray<T>,
	value: string | null,
) => options.find((option) => option.value === value)?.label ?? value;

export const customerTypeLabel = (type: CustomerTypeCode) => labelOf(CUSTOMER_TYPES, type);
export const idTypeLabel = (type: string | null) => labelOf(ID_TYPES, type);
export const contactTypeLabel = (type: string) => labelOf(CONTACT_TYPES, type);
export const genderLabel = (gender: string | null) => labelOf(GENDERS, gender);
