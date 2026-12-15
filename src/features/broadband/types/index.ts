export const ACCOUNT_TYPE = { regular: 1, staff: 2, goldenCitizen: 3 } as const;

export const VOICE_PLAN = {
	prepaid: "SBB_VOICE_PREPAID",
	postpaid: "SBB_VOICE_POSTPAID",
} as const;

export type VoicePlanType = (typeof VOICE_PLAN)[keyof typeof VOICE_PLAN];

export type PlanType = "prepaid" | "postpaid";

export type IpType = "Private IP" | "Public IP";

export const IP_TYPES: Array<IpType> = ["Private IP", "Public IP"];

export const ORDER_STATUS = {
	pending: 1,
	cancelled: 2,
	completed: 3,
	paid: 4,
} as const;

export type OrderStatusId = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

export type OrderStatus = keyof typeof ORDER_STATUS;

export type Customer = {
	id: string;
	firstName: string;
	middleName: string | null;
	lastName: string;
	fullName: string;
	dateOfBirth: string | null;
	phone: string | null;
	email: string | null;
	blacklisted: boolean;
};

export type District = { id: number; name: string };

export type Ctv = { id: number; name: string; districtId: number };

export type AccountType = { id: number; name: string };

export type Service = {
	id: number;
	name: string;
	price: number;
	deposit: number;
};

export type Speed = Service & { provider: string | null };

export type VoiceBundle = Service & {
	planType: VoicePlanType;
	maxLines: number;
	maxFreeLines: number | null;
};

export type OrderFormCatalog = {
	districts: Array<District>;
	ctvs: Array<Ctv>;
	accountTypes: Array<AccountType>;
	ipServices: Array<Service & { ipType: IpType }>;
};

export type SpeedAddons = {
	voiceBundles: Array<VoiceBundle>;
	netflix: Service | null;
	freeNetflixCards: number;
};

export type OrderItem = {
	id: number;
	name: string;
	unitPrice: number;
	quantity: number;
	discount: number;
	subtotal: number;
};

export type OrderSummary = {
	id: number;
	status: OrderStatus;
	customerId: string;
	customerName: string;
	serviceName: string;
	planType: PlanType;
	total: number;
	createdAt: string;
	sellerName: string;
};

export type OrderDetail = OrderSummary & {
	accountType: string;
	location: string;
	serviceId: number;
	depositMonths: number;
	installationFee: number;
	discount: number;
	ipServiceName: string | null;
	ipServicePrice: number;
	items: Array<OrderItem>;
	customer: Customer;
	cashierName: string | null;
	paidAt: string | null;
	account: {
		id: number;
		username: string;
		createdAt: string;
		expiresAt: string | null;
	} | null;
};
