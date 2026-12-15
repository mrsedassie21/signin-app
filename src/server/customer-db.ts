import type { CustomerSearchParams } from "#/features/customers/lib/search-schema";
import { PERSON } from "#/features/customers/types";
import type {
	ContactNumber,
	CustomerLine,
	CustomerProfile,
	CustomerSearchResponse,
	CustomerSearchResult,
	CustomerTypeCode,
} from "#/features/customers/types";

import { findCtv, listCtvs, listDistricts } from "./broadband-db";
import { db } from "./db";
import { required } from "./row";

const SEARCH_LIMIT = 100;

// Column names match the legacy Postgres `customer` table, including the
// adittional02/04/05/06 columns it uses for gender, PO box, house number and area.
addMissingColumns("crm_customer", {
	customertype: "INTEGER NOT NULL DEFAULT 0",
	id_type: "TEXT",
	id_number: "TEXT",
	address: "TEXT",
	city: "TEXT",
	city_id: "INTEGER",
	state: "TEXT",
	district_id: "INTEGER",
	building: "TEXT",
	floor_number: "INTEGER",
	apartment: "TEXT",
	adittional02: "TEXT",
	adittional04: "TEXT",
	adittional05: "TEXT",
	adittional06: "TEXT",
	ethnicity: "TEXT",
	marital_status: "TEXT",
	primary_language: "TEXT",
	occupation: "TEXT",
	occupation_industry: "TEXT",
	created_by: "INTEGER",
	created_at: "TEXT",
});

db.run(`
  CREATE TABLE IF NOT EXISTS customer_contact_numbers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customerid TEXT NOT NULL REFERENCES crm_customer(cust_id),
    phonenumber TEXT NOT NULL,
    type INTEGER NOT NULL DEFAULT 1,
    priority INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE IF NOT EXISTS line (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cust_id TEXT NOT NULL REFERENCES crm_customer(cust_id),
    phone_number TEXT NOT NULL,
    plan_name TEXT,
    deleted INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS ethnicity (
    id INTEGER PRIMARY KEY,
    ethnicity TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE IF NOT EXISTS industry (
    id INTEGER PRIMARY KEY,
    category TEXT NOT NULL,
    industry TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS customer_photo (
    cust_id TEXT PRIMARY KEY REFERENCES crm_customer(cust_id),
    mime TEXT NOT NULL,
    data BLOB NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS crm_customer_first_name ON crm_customer(first_name COLLATE NOCASE);
  CREATE INDEX IF NOT EXISTS crm_customer_last_name ON crm_customer(last_name COLLATE NOCASE);
  CREATE INDEX IF NOT EXISTS crm_customer_id_number ON crm_customer(id_number COLLATE NOCASE);
  CREATE INDEX IF NOT EXISTS customer_contact_numbers_customer ON customer_contact_numbers(customerid);
  CREATE INDEX IF NOT EXISTS line_customer ON line(cust_id);
  CREATE INDEX IF NOT EXISTS line_phone_number ON line(phone_number);
`);

seedReferenceData();

function addMissingColumns(table: string, columns: Record<string, string>) {
	const existing = new Set(
		db
			.query<{ name: string }, []>(`PRAGMA table_info(${table})`)
			.all()
			.map((column) => column.name),
	);

	for (const [name, type] of Object.entries(columns)) {
		if (!existing.has(name)) db.run(`ALTER TABLE ${table} ADD COLUMN ${name} ${type}`);
	}
}

function seedReferenceData() {
	const { count } = required(
		db.query<{ count: number }, []>("SELECT COUNT(*) AS count FROM ethnicity").get(),
	);

	if (count > 0) return;

	db.transaction(() => {
		const ethnicity = db.query("INSERT INTO ethnicity (id, ethnicity) VALUES (?, ?)");
		[
			"Mestizo",
			"Creole",
			"Maya",
			"Garifuna",
			"East Indian",
			"Mennonite",
			"Chinese",
			"Other",
			"Unspecified",
		].forEach((name, index) => ethnicity.run(index + 1, name));

		const industry = db.query("INSERT INTO industry (id, category, industry) VALUES (?, ?, ?)");
		for (const row of [
			[1, "Services", "Tourism and hospitality"],
			[2, "Services", "Retail and wholesale"],
			[3, "Services", "Banking and finance"],
			[4, "Services", "Education"],
			[5, "Services", "Health care"],
			[6, "Services", "Information technology"],
			[7, "Primary", "Agriculture"],
			[8, "Primary", "Fishing"],
			[9, "Industry", "Construction"],
			[10, "Industry", "Manufacturing"],
			[11, "Public", "Government"],
			[12, "Other", "Other"],
		] as const) {
			industry.run(...row);
		}

		const line = db.query("INSERT INTO line (cust_id, phone_number, plan_name) VALUES (?, ?, ?)");
		for (const row of [
			["ITDEV", "6000000", "Smart Postpaid"],
			["C100234", "6101234", "Smart Prepaid"],
			["C100234", "6105555", "Smart Postpaid"],
			["C100567", "6229876", "Smart Prepaid"],
			["C100891", "6334567", "Smart Prepaid"],
		] as const) {
			if (findCustomerRow(row[0])) line.run(...row);
		}

		const district = db.query(
			"UPDATE crm_customer SET state = ?, district_id = ?, city = ?, city_id = ? WHERE cust_id = ?",
		);
		for (const [custId, ctvId] of [
			["ITDEV", 1],
			["C100234", 1],
			["C100567", 5],
			["C100891", 9],
			["C101112", 11],
			["C101450", 4],
		] as const) {
			const ctv = findCtv(ctvId);
			if (ctv) district.run(ctv.districtName, ctv.districtId, ctv.name, ctv.id, custId);
		}
	})();
}

export function listFormOptions() {
	return {
		districts: listDistricts(),
		ctvs: listCtvs(),
		ethnicities: db
			.query<{ id: number; name: string }, []>(
				"SELECT id, ethnicity AS name FROM ethnicity WHERE active = 1 ORDER BY ethnicity",
			)
			.all(),
		industries: db
			.query<{ id: number; name: string; category: string }, []>(
				"SELECT id, industry AS name, category FROM industry ORDER BY category, industry",
			)
			.all(),
	};
}

const digitsSql = (column: string) =>
	`REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(${column}, '-', ''), ' ', ''), '(', ''), ')', ''), '+', '')`;

const escapeLike = (value: string) => value.replace(/[\\%_]/g, (match) => `\\${match}`);

const digits = (value: string) => value.replace(/\D/g, "");

type SearchRow = {
	cust_id: string;
	customertype: number;
	first_name: string;
	middle_name: string | null;
	last_name: string;
	date_of_birth: string | null;
	state: string | null;
	phone: string | null;
	lines: number;
	blacklisted: number;
};

function toSearchResult(row: SearchRow): CustomerSearchResult {
	return {
		id: row.cust_id,
		type: String(row.customertype) as CustomerTypeCode,
		firstName: row.first_name,
		middleName: row.middle_name,
		lastName: row.last_name,
		fullName: [row.first_name, row.middle_name, row.last_name].filter(Boolean).join(" "),
		dateOfBirth: row.date_of_birth,
		district: row.state,
		phone: row.phone,
		lines: row.lines,
		blacklisted: row.blacklisted === 1,
	};
}

const statusColumns = `
  (SELECT COUNT(*) FROM line l WHERE l.cust_id = c.cust_id AND l.deleted = 0) AS lines,
  EXISTS (SELECT 1 FROM customer_blacklist b WHERE b.customer_id = c.cust_id) AS blacklisted`;

const searchSelect = `
  SELECT c.cust_id, c.customertype, c.first_name, c.middle_name, c.last_name, c.date_of_birth, c.state, c.phone,
         ${statusColumns}
  FROM crm_customer c`;

const contactMatches = `(
  ${digitsSql("c.phone")} LIKE ? ESCAPE '\\'
  OR EXISTS (SELECT 1 FROM customer_contact_numbers n
             WHERE n.customerid = c.cust_id AND ${digitsSql("n.phonenumber")} LIKE ? ESCAPE '\\')
)`;

// Field rules follow the legacy lookupCustomer: names match from the start,
// middle names match anywhere, and a customer ID must match exactly.
export function searchCustomers(criteria: CustomerSearchParams): CustomerSearchResponse {
	const where: Array<string> = [];
	const params: Array<string | number> = [];

	const add = (sql: string, ...values: Array<string | number>) => {
		where.push(sql);
		params.push(...values);
	};

	if (criteria.firstName) {
		add(`c.first_name LIKE ? ESCAPE '\\'`, `${escapeLike(criteria.firstName)}%`);
	}

	if (criteria.middleName) {
		add(`c.middle_name LIKE ? ESCAPE '\\'`, `%${escapeLike(criteria.middleName)}%`);
	}

	if (criteria.lastName) {
		add(`c.last_name LIKE ? ESCAPE '\\'`, `${escapeLike(criteria.lastName)}%`);
	}

	if (criteria.customerId) {
		add("c.cust_id = ? COLLATE NOCASE", criteria.customerId);
	}

	if (criteria.phone) {
		add(
			`EXISTS (SELECT 1 FROM line l WHERE l.cust_id = c.cust_id AND l.deleted = 0 AND l.phone_number LIKE ?)`,
			`${digits(criteria.phone)}%`,
		);
	}

	if (criteria.contact && digits(criteria.contact)) {
		const pattern = `%${digits(criteria.contact)}%`;
		add(contactMatches, pattern, pattern);
	}

	if (criteria.account) {
		add(
			"EXISTS (SELECT 1 FROM dedint_account a WHERE a.cust_id = c.cust_id AND a.id = ?)",
			Number(criteria.account),
		);
	}

	for (const token of criteria.q?.split(/\s+/).filter(Boolean) ?? []) {
		const prefix = `${escapeLike(token)}%`;
		const alternatives = [
			`c.first_name LIKE ? ESCAPE '\\'`,
			`c.last_name LIKE ? ESCAPE '\\'`,
			`c.middle_name LIKE ? ESCAPE '\\'`,
			`c.cust_id LIKE ? ESCAPE '\\'`,
			"c.id_number = ? COLLATE NOCASE",
		];
		const values: Array<string | number> = [prefix, prefix, prefix, prefix, token];
		const tokenDigits = digits(token);

		if (tokenDigits.length >= 3 && tokenDigits.length === token.replace(/[\s()+-]/g, "").length) {
			alternatives.push(
				"EXISTS (SELECT 1 FROM line l WHERE l.cust_id = c.cust_id AND l.deleted = 0 AND l.phone_number LIKE ?)",
				contactMatches,
				"EXISTS (SELECT 1 FROM dedint_account a WHERE a.cust_id = c.cust_id AND a.id = ?)",
			);
			values.push(`${tokenDigits}%`, `%${tokenDigits}%`, `%${tokenDigits}%`, Number(tokenDigits));
		}

		add(`(${alternatives.join(" OR ")})`, ...values);
	}

	if (where.length === 0) return { customers: [], truncated: false };

	const rows = db
		.query<SearchRow, Array<string | number>>(
			`${searchSelect} WHERE ${where.join(" AND ")}
       ORDER BY c.last_name COLLATE NOCASE, c.first_name COLLATE NOCASE, c.cust_id
       LIMIT ${SEARCH_LIMIT + 1}`,
		)
		.all(...params);

	return {
		customers: rows.slice(0, SEARCH_LIMIT).map(toSearchResult),
		truncated: rows.length > SEARCH_LIMIT,
	};
}

type ProfileRow = SearchRow & {
	email: string | null;
	id_type: string | null;
	id_number: string | null;
	address: string | null;
	city: string | null;
	building: string | null;
	floor_number: number | null;
	apartment: string | null;
	adittional02: string | null;
	adittional04: string | null;
	adittional05: string | null;
	adittional06: string | null;
	ethnicity_name: string | null;
	marital_status: string | null;
	primary_language: string | null;
	occupation: string | null;
	industry_name: string | null;
	created_at: string | null;
	has_photo: number;
};

function findCustomerRow(id: string) {
	return db
		.query<{ cust_id: string }, [string]>("SELECT cust_id FROM crm_customer WHERE cust_id = ?")
		.get(id);
}

export function findCustomerProfile(id: string): CustomerProfile | null {
	const row = db
		.query<ProfileRow, [string]>(
			`SELECT c.*, ${statusColumns},
              e.ethnicity AS ethnicity_name, i.industry AS industry_name,
              EXISTS (SELECT 1 FROM customer_photo p WHERE p.cust_id = c.cust_id) AS has_photo
       FROM crm_customer c
       LEFT JOIN ethnicity e ON CAST(e.id AS TEXT) = c.ethnicity
       LEFT JOIN industry i ON CAST(i.id AS TEXT) = c.occupation_industry
       WHERE c.cust_id = ? COLLATE NOCASE`,
		)
		.get(id);

	if (!row) return null;

	const contacts = db
		.query<{ id: number; phoneNumber: string; type: number; priority: number }, [string]>(
			`SELECT id, phonenumber AS phoneNumber, type, priority FROM customer_contact_numbers
       WHERE customerid = ? ORDER BY priority, id`,
		)
		.all(row.cust_id)
		.map((contact): ContactNumber => ({
			id: contact.id,
			phoneNumber: contact.phoneNumber,
			type: String(contact.type),
			primary: contact.priority === 0,
		}));

	const activeLines = db
		.query<CustomerLine, [string]>(
			`SELECT id, phone_number AS phoneNumber, plan_name AS planName FROM line
       WHERE cust_id = ? AND deleted = 0 ORDER BY phone_number`,
		)
		.all(row.cust_id);

	const notApplicable = (value: string | null) => (value === "NA" ? null : value);

	return {
		...toSearchResult(row),
		email: row.email,
		idType: row.id_type,
		idNumber: row.id_number,
		gender: notApplicable(row.adittional02),
		ethnicity: row.ethnicity_name,
		maritalStatus: notApplicable(row.marital_status),
		primaryLanguage: notApplicable(row.primary_language),
		occupation: notApplicable(row.occupation),
		industry: row.industry_name,
		poBox: row.adittional04,
		address: {
			street: row.address,
			houseNumber: row.adittional05,
			building: row.building,
			apartment: row.apartment,
			floorNumber: row.floor_number,
			area: row.adittional06,
			city: row.city,
		},
		contacts,
		activeLines,
		hasPhoto: row.has_photo === 1,
		createdAt: row.created_at,
	};
}

export function findCustomerPhoto(id: string) {
	const photo = db
		.query<{ mime: string; data: Uint8Array }, [string]>(
			"SELECT mime, data FROM customer_photo WHERE cust_id = ?",
		)
		.get(id);

	return photo ? `data:${photo.mime};base64,${Buffer.from(photo.data).toString("base64")}` : null;
}

export function findCustomerByIdNumber(idNumber: string) {
	return (
		db
			.query<{ cust_id: string }, [string]>(
				"SELECT cust_id FROM crm_customer WHERE id_number = ? COLLATE NOCASE LIMIT 1",
			)
			.get(idNumber)?.cust_id ?? null
	);
}

export type NewCustomer = {
	customerType: CustomerTypeCode;
	firstName: string;
	middleName: string | null;
	lastName: string;
	dateOfBirth: string;
	idType: string;
	idNumber: string;
	email: string | null;
	poBox: string | null;
	contacts: Array<{ phoneNumber: string; type: number; primary: boolean }>;
	ctvId: number;
	street: string | null;
	houseNumber: string | null;
	building: string | null;
	apartment: string | null;
	area: string | null;
	floorNumber: number | null;
	gender: string | null;
	ethnicityId: string | null;
	maritalStatus: string | null;
	primaryLanguage: string | null;
	occupation: string | null;
	industryId: string | null;
	photo: Uint8Array;
	createdBy: number;
};

function nextCustomerId() {
	const { last } = required(
		db
			.query<{ last: number }, []>(
				`SELECT COALESCE(MAX(CAST(SUBSTR(cust_id, 2) AS INTEGER)), 100000) AS last
       FROM crm_customer WHERE cust_id GLOB 'C[0-9]*'`,
			)
			.get(),
	);

	return `C${last + 1}`;
}

export function insertCustomer(customer: NewCustomer) {
	return db.transaction(() => {
		const ctv = findCtv(customer.ctvId);
		if (!ctv) throw new Error("Select a city, town or village.");

		const id = nextCustomerId();
		const primary =
			customer.contacts.find((contact) => contact.primary) ?? customer.contacts.at(0) ?? null;
		const isPerson = customer.customerType === PERSON;
		const personOnly = (value: string | null) => (isPerson ? value : "NA");

		db.query(
			`INSERT INTO crm_customer
        (cust_id, customertype, first_name, middle_name, last_name, date_of_birth, phone, email,
         id_type, id_number, address, city, city_id, state, district_id, building, floor_number, apartment,
         adittional02, adittional04, adittional05, adittional06,
         ethnicity, marital_status, primary_language, occupation, occupation_industry, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
		).run(
			id,
			Number(customer.customerType),
			customer.firstName,
			customer.middleName,
			customer.lastName,
			customer.dateOfBirth,
			primary?.phoneNumber ?? null,
			customer.email,
			customer.idType,
			customer.idNumber,
			customer.street,
			ctv.name,
			ctv.id,
			ctv.districtName,
			ctv.districtId,
			customer.building,
			customer.floorNumber,
			customer.apartment,
			personOnly(customer.gender),
			customer.poBox,
			customer.houseNumber,
			customer.area,
			personOnly(customer.ethnicityId),
			personOnly(customer.maritalStatus),
			personOnly(customer.primaryLanguage),
			personOnly(customer.occupation),
			customer.industryId,
			customer.createdBy,
		);

		const contact = db.query(
			"INSERT INTO customer_contact_numbers (customerid, phonenumber, type, priority) VALUES (?, ?, ?, ?)",
		);
		for (const number of customer.contacts) {
			contact.run(id, number.phoneNumber, number.type, number === primary ? 0 : 1);
		}

		db.query("INSERT INTO customer_photo (cust_id, mime, data) VALUES (?, ?, ?)").run(
			id,
			"image/jpeg",
			customer.photo,
		);

		return id;
	})();
}
