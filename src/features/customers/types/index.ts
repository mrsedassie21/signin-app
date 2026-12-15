export const CUSTOMER_TYPES = [
	{ value: "0", label: "Person", hint: "An individual customer." },
	{ value: "1", label: "Business", hint: "A registered company." },
	{ value: "2", label: "Government", hint: "A government office or ministry." },
] as const;

export type CustomerTypeCode = (typeof CUSTOMER_TYPES)[number]["value"];

export const PERSON: CustomerTypeCode = "0";

export const ID_TYPES = [
	{ value: "SSC", label: "Social Security Card" },
	{ value: "Passport", label: "Passport" },
	{ value: "Driver", label: "Driver's License" },
	{ value: "TIN", label: "Tax Identification Number" },
] as const;

export const CONTACT_TYPES = [
	{ value: "1", label: "Mobile" },
	{ value: "2", label: "Home" },
	{ value: "3", label: "Work" },
] as const;

export const GENDERS = [
	{ value: "0", label: "Male" },
	{ value: "1", label: "Female" },
] as const;

export const MARITAL_STATUSES = [
	"Single",
	"Married",
	"Separated",
	"Divorced",
	"Widowed",
	"Prefer not to answer",
] as const;

export const LANGUAGES = ["English", "Spanish", "Maya", "Garifuna", "German", "Other"] as const;

export type CustomerSearchResult = {
	id: string;
	type: CustomerTypeCode;
	firstName: string;
	middleName: string | null;
	lastName: string;
	fullName: string;
	dateOfBirth: string | null;
	district: string | null;
	phone: string | null;
	lines: number;
	blacklisted: boolean;
};

export type CustomerSearchResponse = {
	customers: Array<CustomerSearchResult>;
	truncated: boolean;
};

export type ContactNumber = {
	id: number;
	phoneNumber: string;
	type: string;
	primary: boolean;
};

export type CustomerLine = {
	id: number;
	phoneNumber: string;
	planName: string | null;
};

export type CustomerProfile = CustomerSearchResult & {
	email: string | null;
	idType: string | null;
	idNumber: string | null;
	gender: string | null;
	ethnicity: string | null;
	maritalStatus: string | null;
	primaryLanguage: string | null;
	occupation: string | null;
	industry: string | null;
	poBox: string | null;
	address: {
		street: string | null;
		houseNumber: string | null;
		building: string | null;
		apartment: string | null;
		floorNumber: number | null;
		area: string | null;
		city: string | null;
	};
	contacts: Array<ContactNumber>;
	activeLines: Array<CustomerLine>;
	hasPhoto: boolean;
	createdAt: string | null;
};

export type Option = { id: number; name: string };

export type CustomerFormOptions = {
	districts: Array<Option>;
	ctvs: Array<Option & { districtId: number }>;
	ethnicities: Array<Option>;
	industries: Array<Option & { category: string }>;
};
