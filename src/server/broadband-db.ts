import { ACCOUNT_TYPE, ORDER_STATUS, VOICE_PLAN } from "#/features/broadband/types";
import type {
	Customer,
	IpType,
	OrderDetail,
	OrderStatus,
	OrderStatusId,
	OrderSummary,
	PlanType,
	Service,
	Speed,
	VoiceBundle,
	VoicePlanType,
} from "#/features/broadband/types";
import type { QuoteLine } from "#/features/broadband/lib/pricing";

import { db } from "./db";
import { required } from "./row";

// Table and column names follow the legacy newSWTool Postgres schema so the
// queries can move to that database with little change.
db.run(`
  CREATE TABLE IF NOT EXISTS fw_district (
    district_id INTEGER PRIMARY KEY,
    district_name TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS fw_city_town_village (
    ctv_id INTEGER PRIMARY KEY,
    ctv_name TEXT NOT NULL,
    district_id INTEGER NOT NULL REFERENCES fw_district(district_id),
    smartbroadband_rating_group_id INTEGER
  );
  CREATE TABLE IF NOT EXISTS dedint_service_provider (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS dedint_service (
    service_id INTEGER PRIMARY KEY,
    service_descp TEXT NOT NULL,
    plan TEXT,
    service_type TEXT,
    price REAL NOT NULL DEFAULT 0,
    deposit REAL NOT NULL DEFAULT 0,
    rating_group_id INTEGER,
    correlation_ids TEXT,
    enable_pos INTEGER NOT NULL DEFAULT 1,
    dedint_service_provider_id INTEGER REFERENCES dedint_service_provider(id)
  );
  CREATE TABLE IF NOT EXISTS dedint_service_voice_config (
    dedint_service_id INTEGER PRIMARY KEY REFERENCES dedint_service(service_id),
    max_lines INTEGER NOT NULL DEFAULT 1,
    max_free_lines INTEGER
  );
  CREATE TABLE IF NOT EXISTS dedint_account_type (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS dedint_cards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type_id INTEGER NOT NULL DEFAULT 1,
    dedint_account_id INTEGER
  );
  CREATE TABLE IF NOT EXISTS crm_customer (
    cust_id TEXT PRIMARY KEY,
    first_name TEXT NOT NULL,
    middle_name TEXT,
    last_name TEXT NOT NULL,
    date_of_birth TEXT,
    phone TEXT,
    email TEXT
  );
  CREATE TABLE IF NOT EXISTS customer_blacklist (
    customer_id TEXT PRIMARY KEY REFERENCES crm_customer(cust_id)
  );
  CREATE TABLE IF NOT EXISTS broadband_invoice (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cust_id TEXT NOT NULL REFERENCES crm_customer(cust_id),
    plan_type TEXT NOT NULL,
    account_type INTEGER NOT NULL REFERENCES dedint_account_type(id),
    ctv_id INTEGER NOT NULL REFERENCES fw_city_town_village(ctv_id),
    service INTEGER NOT NULL REFERENCES dedint_service(service_id),
    service_price REAL NOT NULL,
    deposit_months INTEGER NOT NULL,
    installation_fee REAL NOT NULL,
    discount REAL NOT NULL DEFAULT 0,
    deposit REAL NOT NULL DEFAULT 0,
    total REAL NOT NULL,
    ip_service_id INTEGER REFERENCES dedint_service(service_id),
    ip_service_id_price REAL NOT NULL DEFAULT 0,
    voice_service_id INTEGER REFERENCES dedint_service(service_id),
    voice_lines INTEGER,
    netflix_service_id INTEGER REFERENCES dedint_service(service_id),
    seller_id INTEGER NOT NULL,
    seller_name TEXT NOT NULL,
    cashier_id INTEGER,
    cashier_name TEXT,
    payment_regtimestamp TEXT,
    dedint_account_id INTEGER,
    status_id INTEGER NOT NULL,
    regtimestamp TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS broadband_invoice_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id INTEGER NOT NULL REFERENCES broadband_invoice(id),
    name TEXT NOT NULL,
    unit_price REAL NOT NULL,
    quantity INTEGER NOT NULL,
    discount REAL NOT NULL DEFAULT 0,
    subtotal REAL NOT NULL
  );
  CREATE TABLE IF NOT EXISTS dedint_account (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cust_id TEXT NOT NULL REFERENCES crm_customer(cust_id),
    invoice_id INTEGER NOT NULL UNIQUE REFERENCES broadband_invoice(id),
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    sm_mac TEXT UNIQUE,
    router_mac TEXT UNIQUE,
    wireless_mac TEXT UNIQUE,
    service_id INTEGER NOT NULL REFERENCES dedint_service(service_id),
    plan_type TEXT NOT NULL,
    expires_at TEXT,
    created_by INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

seedCatalog();

function seedCatalog() {
	const { count } = required(
		db.query<{ count: number }, []>("SELECT COUNT(*) AS count FROM dedint_service").get(),
	);

	if (count > 0) return;

	db.transaction(() => {
		const district = db.query("INSERT INTO fw_district VALUES (?, ?)");
		for (const row of [
			[1, "Belize"],
			[2, "Cayo"],
			[3, "Corozal"],
			[4, "Orange Walk"],
			[5, "Stann Creek"],
			[6, "Toledo"],
		] as const) {
			district.run(...row);
		}

		const ctv = db.query("INSERT INTO fw_city_town_village VALUES (?, ?, ?, ?)");
		for (const row of [
			[1, "Belize City", 1, 1],
			[2, "Ladyville", 1, 1],
			[3, "Burrell Boom", 1, 3],
			[4, "Belmopan", 2, 1],
			[5, "San Ignacio", 2, 1],
			[6, "Benque Viejo", 2, 3],
			[7, "Corozal Town", 3, 1],
			[8, "Sarteneja", 3, 3],
			[9, "Orange Walk Town", 4, 1],
			[10, "San Estevan", 4, 5],
			[11, "Dangriga", 5, 1],
			[12, "Hopkins", 5, 3],
			[13, "Punta Gorda", 6, 1],
			[14, "San Antonio", 6, 5],
		] as const) {
			ctv.run(...row);
		}

		const provider = db.query("INSERT INTO dedint_service_provider VALUES (?, ?)");
		provider.run(1, "Smart Fiber");
		provider.run(2, "Smart Wireless");

		const service = db.query(
			`INSERT INTO dedint_service
        (service_id, service_descp, plan, service_type, price, deposit, rating_group_id, correlation_ids, dedint_service_provider_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		);
		const sbb = "Smart Broadband";
		for (const row of [
			[101, "10 MB Smart Broadband", sbb, "SBB", 45, 0, 1, null, 1],
			[102, "25 MB Smart Broadband", sbb, "SBB", 75, 0, 1, null, 1],
			[103, "50 MB Smart Broadband", sbb, "SBB", 115, 0, 1, null, 1],
			[104, "100 MB Smart Broadband", sbb, "SBB", 175, 0, 1, null, 1],
			[111, "10 MB Smart Broadband-STAFF", sbb, "SBB", 20, 0, 1, null, 1],
			[112, "25 MB Smart Broadband-STAFF", sbb, "SBB", 35, 0, 1, null, 1],
			[121, "10 MB Smart Broadband Golden Citizens", sbb, "SBB", 30, 0, 1, null, 1],
			[122, "25 MB Smart Broadband Golden Citizens", sbb, "SBB", 50, 0, 1, null, 1],
			[201, "5 MB Smart Broadband", sbb, "SBB", 35, 0, 3, null, 2],
			[202, "10 MB Smart Broadband", sbb, "SBB", 55, 0, 3, null, 2],
			[211, "5 MB Smart Broadband-STAFF", sbb, "SBB", 15, 0, 3, null, 2],
			[221, "5 MB Smart Broadband Golden Citizens", sbb, "SBB", 25, 0, 3, null, 2],
			[
				301,
				"Smart Voice Postpaid",
				"Voice",
				VOICE_PLAN.postpaid,
				25,
				50,
				null,
				"[102,103,104,202]",
				null,
			],
			[302, "Smart Voice Unlimited", "Voice", VOICE_PLAN.postpaid, 40, 60, null, "[103,104]", null],
			[
				303,
				"Smart Voice Prepaid",
				"Voice",
				VOICE_PLAN.prepaid,
				10,
				0,
				null,
				"[101,102,121,122,201,202]",
				null,
			],
			[401, "Netflix Standard", "Netflix", "SBB_NETFLIX", 18, 36, null, "[103,104]", null],
			[501, "1 Private IP", sbb, "IP", 0, 0, null, null, null],
			[502, "1 Public IP", sbb, "IP", 15, 0, null, null, null],
			[503, "5 Public IP", sbb, "IP", 60, 0, null, null, null],
		] as const) {
			service.run(...row);
		}

		const voiceConfig = db.query("INSERT INTO dedint_service_voice_config VALUES (?, ?, ?)");
		voiceConfig.run(301, 3, 1);
		voiceConfig.run(302, 5, 0);

		const accountType = db.query("INSERT INTO dedint_account_type VALUES (?, ?)");
		accountType.run(ACCOUNT_TYPE.regular, "Regular");
		accountType.run(ACCOUNT_TYPE.staff, "Staff");
		accountType.run(ACCOUNT_TYPE.goldenCitizen, "Golden Citizen");

		const card = db.query("INSERT INTO dedint_cards (type_id) VALUES (1)");
		card.run();
		card.run();
		card.run();

		const customer = db.query("INSERT INTO crm_customer VALUES (?, ?, ?, ?, ?, ?, ?)");
		for (const row of [
			["ITDEV", "IT", null, "Development", "2013-07-18", "501-600-0000", "itdev@example.com"],
			["C100234", "Maria", "Elena", "Chen", "1988-03-02", "501-610-1234", "maria.chen@example.com"],
			["C100567", "Jorge", null, "Ramirez", "1979-11-21", "501-622-9876", null],
			["C100891", "Aisha", "K", "Young", "1995-06-14", "501-633-4567", "aisha.young@example.com"],
			["C101112", "Daniel", null, "Flowers", "1983-01-30", "501-644-1111", null],
			["C101450", "Priya", null, "Castillo", "1952-09-09", "501-655-2222", "priya.c@example.com"],
		] as const) {
			customer.run(...row);
		}

		db.query("INSERT INTO customer_blacklist VALUES (?)").run("C101112");
	})();
}

type CustomerRow = {
	cust_id: string;
	first_name: string;
	middle_name: string | null;
	last_name: string;
	date_of_birth: string | null;
	phone: string | null;
	email: string | null;
	blacklisted: number;
};

const customerSelect = `
  SELECT c.*, EXISTS (SELECT 1 FROM customer_blacklist b WHERE b.customer_id = c.cust_id) AS blacklisted
  FROM crm_customer c`;

function toCustomer(row: CustomerRow): Customer {
	return {
		id: row.cust_id,
		firstName: row.first_name,
		middleName: row.middle_name,
		lastName: row.last_name,
		fullName: [row.first_name, row.middle_name, row.last_name].filter(Boolean).join(" "),
		dateOfBirth: row.date_of_birth,
		phone: row.phone,
		email: row.email,
		blacklisted: row.blacklisted === 1,
	};
}

export function listCustomers() {
	return db
		.query<CustomerRow, []>(`${customerSelect} ORDER BY c.last_name, c.first_name`)
		.all()
		.map(toCustomer);
}

export function findCustomer(id: string) {
	const row = db.query<CustomerRow, [string]>(`${customerSelect} WHERE c.cust_id = ?`).get(id);

	return row ? toCustomer(row) : null;
}

export function listDistricts() {
	return db
		.query<{ id: number; name: string }, []>(
			"SELECT district_id AS id, district_name AS name FROM fw_district WHERE district_id > 0 ORDER BY district_name",
		)
		.all();
}

export function listCtvs() {
	return db
		.query<{ id: number; name: string; districtId: number }, []>(
			"SELECT ctv_id AS id, ctv_name AS name, district_id AS districtId FROM fw_city_town_village ORDER BY ctv_name",
		)
		.all();
}

export function findCtv(ctvId: number) {
	return db
		.query<
			{
				id: number;
				name: string;
				districtId: number;
				districtName: string;
				ratingGroupId: number | null;
			},
			[number]
		>(
			`SELECT v.ctv_id AS id, v.ctv_name AS name, v.district_id AS districtId,
              d.district_name AS districtName, v.smartbroadband_rating_group_id AS ratingGroupId
       FROM fw_city_town_village v JOIN fw_district d ON d.district_id = v.district_id
       WHERE v.ctv_id = ?`,
		)
		.get(ctvId);
}

export function listAccountTypes() {
	return db
		.query<{ id: number; name: string }, []>("SELECT id, name FROM dedint_account_type ORDER BY id")
		.all();
}

export function listIpServices() {
	return db
		.query<Service, []>(
			`SELECT service_id AS id, service_descp AS name, price, deposit FROM dedint_service
       WHERE TRIM(plan) = 'Smart Broadband' AND (service_descp LIKE '%Private IP%' OR service_descp LIKE '%Public IP%')
       ORDER BY service_id`,
		)
		.all()
		.map((service) => {
			const ipType: IpType = service.name.includes("Private IP") ? "Private IP" : "Public IP";

			return { ...service, ipType };
		});
}

const speedSelect = `
  SELECT ds.service_id AS id, ds.service_descp AS name, ds.price, ds.deposit, dsp.name AS provider
  FROM dedint_service ds
  JOIN dedint_service_provider dsp ON ds.dedint_service_provider_id = dsp.id
  WHERE ds.enable_pos = 1`;

// Mirrors getCTVServices / getStaffServices / getGoldenCitizensServices in the
// legacy crmUtils, including the fallback to every regular speed when a CTV's
// rating group has none of its own.
export function listSpeeds(ctvId: number, accountTypeId: number): Array<Speed> {
	const ctv = findCtv(ctvId);
	if (!ctv) return [];

	const group = ctv.ratingGroupId ?? -1;
	const notStaff = `ds.service_descp NOT LIKE '%-STAFF%'`;
	const notGolden = `ds.service_descp NOT LIKE '%Golden Citizens'`;

	if (accountTypeId === ACCOUNT_TYPE.staff) {
		return db
			.query<Speed, [number]>(
				`${speedSelect} AND ds.rating_group_id = ? AND ds.service_descp LIKE '%-STAFF%' ORDER BY ds.service_id`,
			)
			.all(group);
	}

	if (accountTypeId === ACCOUNT_TYPE.goldenCitizen) {
		return db
			.query<Speed, [number]>(
				`${speedSelect} AND ds.rating_group_id = ? AND ${notStaff} ORDER BY ds.service_id`,
			)
			.all(group);
	}

	const speeds = db
		.query<Speed, [number]>(
			`${speedSelect} AND ds.rating_group_id = ? AND ${notStaff} AND ${notGolden} ORDER BY ds.service_id`,
		)
		.all(group);

	if (speeds.length > 0) return speeds;

	return db
		.query<Speed, []>(
			`${speedSelect} AND ds.plan LIKE '%Smart Broadband%' AND ds.rating_group_id <> 2 AND ${notStaff} AND ${notGolden}
       ORDER BY ds.service_id`,
		)
		.all();
}

export function findService(serviceId: number) {
	return db
		.query<Service & { serviceType: string | null }, [number]>(
			`SELECT service_id AS id, service_descp AS name, price, deposit, service_type AS serviceType
       FROM dedint_service WHERE service_id = ?`,
		)
		.get(serviceId);
}

export function listVoiceBundles(speedServiceId: number): Array<VoiceBundle> {
	return db
		.query<
			Service & { planType: VoicePlanType; maxLines: number | null; maxFreeLines: number | null },
			[number]
		>(
			`SELECT ds.service_id AS id, ds.service_descp AS name, ds.price, ds.deposit, ds.service_type AS planType,
              vc.max_lines AS maxLines, vc.max_free_lines AS maxFreeLines
       FROM dedint_service ds
       LEFT JOIN dedint_service_voice_config vc ON vc.dedint_service_id = ds.service_id
       WHERE ds.service_type IN ('${VOICE_PLAN.prepaid}', '${VOICE_PLAN.postpaid}')
         AND EXISTS (SELECT 1 FROM json_each(ds.correlation_ids) j WHERE j.value = ?)
       ORDER BY ds.service_id`,
		)
		.all(speedServiceId)
		.map((bundle) => ({
			...bundle,
			maxLines: Math.max(bundle.maxLines ?? 1, 1),
			maxFreeLines: bundle.maxFreeLines === null ? null : Math.max(bundle.maxFreeLines, 0),
		}));
}

export function findNetflixService(speedServiceId: number) {
	return db
		.query<Service, [number]>(
			`SELECT service_id AS id, service_descp AS name, price, deposit FROM dedint_service
       WHERE service_type = 'SBB_NETFLIX'
         AND EXISTS (SELECT 1 FROM json_each(correlation_ids) j WHERE j.value = ?)
       LIMIT 1`,
		)
		.get(speedServiceId);
}

export function countFreeNetflixCards() {
	return required(
		db
			.query<{ count: number }, []>(
				"SELECT COUNT(*) AS count FROM dedint_cards WHERE type_id = 1 AND dedint_account_id IS NULL",
			)
			.get(),
	).count;
}

export type NewOrder = {
	customerId: string;
	planType: PlanType;
	accountTypeId: number;
	ctvId: number;
	serviceId: number;
	servicePrice: number;
	depositMonths: number;
	installationFee: number;
	discount: number;
	deposit: number;
	total: number;
	ipServiceId: number;
	ipServicePrice: number;
	voiceServiceId: number | null;
	voiceLines: number | null;
	netflixServiceId: number | null;
	sellerId: number;
	sellerName: string;
	lines: Array<QuoteLine>;
};

export function insertOrder(order: NewOrder) {
	return db.transaction(() => {
		const paid = order.total === 0;
		const { id } = required(
			db
				.query<{ id: number }, Array<string | number | null>>(
					`INSERT INTO broadband_invoice
          (cust_id, plan_type, account_type, ctv_id, service, service_price, deposit_months, installation_fee,
           discount, deposit, total, ip_service_id, ip_service_id_price, voice_service_id, voice_lines,
           netflix_service_id, seller_id, seller_name, cashier_id, cashier_name, payment_regtimestamp, status_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ${paid ? "datetime('now')" : "NULL"}, ?)
         RETURNING id`,
				)
				.get(
					order.customerId,
					order.planType,
					order.accountTypeId,
					order.ctvId,
					order.serviceId,
					order.servicePrice,
					order.depositMonths,
					order.installationFee,
					order.discount,
					order.deposit,
					order.total,
					order.ipServiceId,
					order.ipServicePrice,
					order.voiceServiceId,
					order.voiceLines,
					order.netflixServiceId,
					order.sellerId,
					order.sellerName,
					paid ? order.sellerId : null,
					paid ? order.sellerName : null,
					paid ? ORDER_STATUS.paid : ORDER_STATUS.pending,
				),
		);

		const item = db.query(
			`INSERT INTO broadband_invoice_items (invoice_id, name, unit_price, quantity, discount, subtotal)
       VALUES (?, ?, ?, ?, ?, ?)`,
		);
		for (const line of order.lines) {
			item.run(id, line.name, line.unitPrice, line.quantity, line.discount, line.subtotal);
		}

		return id;
	})();
}

const statusById = Object.fromEntries(
	Object.entries(ORDER_STATUS).map(([name, id]) => [id, name]),
) as Record<OrderStatusId, OrderStatus>;

type OrderRow = {
	id: number;
	status_id: OrderStatusId;
	cust_id: string;
	customer_name: string;
	service_name: string;
	plan_type: PlanType;
	total: number;
	regtimestamp: string;
	seller_name: string;
};

const orderSelect = `
  SELECT i.*, ds.service_descp AS service_name,
         TRIM(c.first_name || ' ' || COALESCE(c.middle_name || ' ', '') || c.last_name) AS customer_name
  FROM broadband_invoice i
  JOIN crm_customer c ON c.cust_id = i.cust_id
  JOIN dedint_service ds ON ds.service_id = i.service`;

function toOrderSummary(row: OrderRow): OrderSummary {
	return {
		id: row.id,
		status: statusById[row.status_id],
		customerId: row.cust_id,
		customerName: row.customer_name,
		serviceName: row.service_name,
		planType: row.plan_type,
		total: row.total,
		createdAt: row.regtimestamp,
		sellerName: row.seller_name,
	};
}

export function listOrders() {
	return db.query<OrderRow, []>(`${orderSelect} ORDER BY i.id DESC`).all().map(toOrderSummary);
}

type OrderDetailRow = OrderRow & {
	account_type: number;
	account_type_name: string;
	ctv_id: number;
	service: number;
	deposit_months: number;
	installation_fee: number;
	discount: number;
	ip_service_id: number | null;
	ip_service_name: string | null;
	ip_service_id_price: number;
	netflix_service_id: number | null;
	cashier_name: string | null;
	payment_regtimestamp: string | null;
	dedint_account_id: number | null;
};

export function findOrderRow(id: number) {
	return db
		.query<OrderDetailRow, [number]>(
			`SELECT i.*, ds.service_descp AS service_name, ip.service_descp AS ip_service_name, t.name AS account_type_name,
              TRIM(c.first_name || ' ' || COALESCE(c.middle_name || ' ', '') || c.last_name) AS customer_name
       FROM broadband_invoice i
       JOIN crm_customer c ON c.cust_id = i.cust_id
       JOIN dedint_service ds ON ds.service_id = i.service
       JOIN dedint_account_type t ON t.id = i.account_type
       LEFT JOIN dedint_service ip ON ip.service_id = i.ip_service_id
       WHERE i.id = ?`,
		)
		.get(id);
}

export function findOrder(id: number): OrderDetail | null {
	const row = findOrderRow(id);
	if (!row) return null;

	const ctv = findCtv(row.ctv_id);
	const items = db
		.query<
			{
				id: number;
				name: string;
				unitPrice: number;
				quantity: number;
				discount: number;
				subtotal: number;
			},
			[number]
		>(
			`SELECT id, name, unit_price AS unitPrice, quantity, discount, subtotal
       FROM broadband_invoice_items WHERE invoice_id = ? ORDER BY id`,
		)
		.all(id);
	const account = row.dedint_account_id
		? db
				.query<
					{ id: number; username: string; createdAt: string; expiresAt: string | null },
					[number]
				>(
					"SELECT id, username, created_at AS createdAt, expires_at AS expiresAt FROM dedint_account WHERE id = ?",
				)
				.get(row.dedint_account_id)
		: null;

	return {
		...toOrderSummary(row),
		accountType: row.account_type_name,
		location: ctv ? `${ctv.name}, ${ctv.districtName}` : "Unknown",
		serviceId: row.service,
		depositMonths: row.deposit_months,
		installationFee: row.installation_fee,
		discount: row.discount,
		ipServiceName: row.ip_service_name,
		ipServicePrice: row.ip_service_id_price,
		items,
		customer: required(findCustomer(row.cust_id)),
		cashierName: row.cashier_name,
		paidAt: row.payment_regtimestamp,
		account: account ?? null,
	};
}

export function markOrderPaid(id: number, cashierId: number, cashierName: string) {
	const result = db
		.query(
			`UPDATE broadband_invoice
       SET status_id = ?, cashier_id = ?, cashier_name = ?, payment_regtimestamp = datetime('now')
       WHERE id = ? AND status_id = ?`,
		)
		.run(ORDER_STATUS.paid, cashierId, cashierName, id, ORDER_STATUS.pending);

	return result.changes === 1;
}

export function markOrderCancelled(id: number) {
	const result = db
		.query("UPDATE broadband_invoice SET status_id = ? WHERE id = ? AND status_id = ?")
		.run(ORDER_STATUS.cancelled, id, ORDER_STATUS.pending);

	return result.changes === 1;
}

export function findAccountConflict(fields: {
	username: string;
	smMac: string | null;
	routerMac: string | null;
	wirelessMac: string | null;
}) {
	const macs = [fields.smMac, fields.routerMac, fields.wirelessMac].filter((mac): mac is string =>
		Boolean(mac),
	);

	if (
		db
			.query<{ id: number }, [string]>("SELECT id FROM dedint_account WHERE username = ?")
			.get(fields.username)
	) {
		return `A user with username “${fields.username}” already exists.`;
	}

	for (const mac of macs) {
		const taken = db
			.query<{ id: number }, [string, string, string]>(
				"SELECT id FROM dedint_account WHERE sm_mac = ? OR router_mac = ? OR wireless_mac = ?",
			)
			.get(mac, mac, mac);

		if (taken) return `The MAC address ${mac} is already assigned to another account.`;
	}

	return null;
}

export type NewAccount = {
	orderId: number;
	customerId: string;
	username: string;
	passwordHash: string;
	smMac: string | null;
	routerMac: string | null;
	wirelessMac: string | null;
	serviceId: number;
	planType: PlanType;
	depositMonths: number;
	assignNetflixCard: boolean;
	createdBy: number;
};

export function activateOrder(account: NewAccount) {
	return db.transaction(() => {
		const { id } = required(
			db
				.query<{ id: number }, Array<string | number | null>>(
					`INSERT INTO dedint_account
          (cust_id, invoice_id, username, password_hash, sm_mac, router_mac, wireless_mac, service_id, plan_type,
           expires_at, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?,
                 ${account.planType === "prepaid" ? `datetime('now', '+' || ? || ' months')` : "?"}, ?)
         RETURNING id`,
				)
				.get(
					account.customerId,
					account.orderId,
					account.username,
					account.passwordHash,
					account.smMac,
					account.routerMac,
					account.wirelessMac,
					account.serviceId,
					account.planType,
					account.planType === "prepaid" ? account.depositMonths : null,
					account.createdBy,
				),
		);

		if (account.assignNetflixCard) {
			const card = db
				.query(
					`UPDATE dedint_cards SET dedint_account_id = ?
           WHERE id = (SELECT id FROM dedint_cards WHERE type_id = 1 AND dedint_account_id IS NULL LIMIT 1)`,
				)
				.run(id);

			if (card.changes !== 1) {
				throw new Error("No free credit cards are left to set up Netflix for this account.");
			}
		}

		const updated = db
			.query(
				"UPDATE broadband_invoice SET status_id = ?, dedint_account_id = ? WHERE id = ? AND status_id = ?",
			)
			.run(ORDER_STATUS.completed, id, account.orderId, ORDER_STATUS.paid);

		if (updated.changes !== 1) {
			throw new Error("This order is no longer waiting for activation.");
		}

		return id;
	})();
}
