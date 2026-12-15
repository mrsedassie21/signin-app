import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
	DEFAULT_INSTALL_FEE,
	activateSchema,
	orderSchema,
} from "#/features/broadband/lib/order-schema";
import { quoteOrder } from "#/features/broadband/lib/pricing";
import type { QuoteInput } from "#/features/broadband/lib/pricing";
import { ORDER_STATUS, VOICE_PLAN } from "#/features/broadband/types";
import type { OrderFormCatalog, PlanType, SpeedAddons } from "#/features/broadband/types";

import {
	activateOrder,
	countFreeNetflixCards,
	findAccountConflict,
	findCtv,
	findCustomer,
	findNetflixService,
	findOrder,
	findOrderRow,
	insertOrder,
	listAccountTypes,
	listCtvs,
	listCustomers,
	listDistricts,
	listIpServices,
	listOrders,
	listSpeeds,
	listVoiceBundles,
	markOrderCancelled,
	markOrderPaid,
} from "./broadband-db";
import { authMiddleware } from "./middleware";
import { validateWith } from "./validate";

const orderIdSchema = z.object({ orderId: z.number().int().positive() });

export const listCustomersFn = createServerFn({ method: "GET" })
	.middleware([authMiddleware])
	.handler(() => listCustomers());

export const getCustomerFn = createServerFn({ method: "GET" })
	.middleware([authMiddleware])
	.validator(validateWith(z.object({ customerId: z.string().trim().min(1) })))
	.handler(({ data }) => findCustomer(data.customerId));

export const getOrderFormCatalogFn = createServerFn({ method: "GET" })
	.middleware([authMiddleware])
	.handler((): OrderFormCatalog => ({
		districts: listDistricts(),
		ctvs: listCtvs(),
		accountTypes: listAccountTypes(),
		ipServices: listIpServices(),
	}));

export const listSpeedsFn = createServerFn({ method: "GET" })
	.middleware([authMiddleware])
	.validator(
		validateWith(
			z.object({ ctvId: z.number().int().positive(), accountTypeId: z.number().int().positive() }),
		),
	)
	.handler(({ data }) => listSpeeds(data.ctvId, data.accountTypeId));

export const getSpeedAddonsFn = createServerFn({ method: "GET" })
	.middleware([authMiddleware])
	.validator(validateWith(z.object({ serviceId: z.number().int().positive() })))
	.handler(({ data }): SpeedAddons => ({
		voiceBundles: listVoiceBundles(data.serviceId),
		netflix: findNetflixService(data.serviceId) ?? null,
		freeNetflixCards: countFreeNetflixCards(),
	}));

export const listOrdersFn = createServerFn({ method: "GET" })
	.middleware([authMiddleware])
	.handler(() => listOrders());

export const getOrderFn = createServerFn({ method: "GET" })
	.middleware([authMiddleware])
	.validator(validateWith(orderIdSchema))
	.handler(({ data }) => findOrder(data.orderId));

// Every price is read again from the catalog here. The amounts the browser
// showed are never trusted.
export const createOrderFn = createServerFn({ method: "POST" })
	.middleware([authMiddleware])
	.validator(validateWith(orderSchema))
	.handler(({ data, context }) => {
		const customer = findCustomer(data.customerId);

		if (!customer) {
			throw new Error("The selected customer does not exist.");
		}

		if (customer.blacklisted) {
			throw new Error("This customer is in the blacklist for non-payment.");
		}

		const accountTypeId = Number(data.accountTypeId);
		const ctvId = Number(data.ctvId);
		const serviceId = Number(data.serviceId);
		const planType = data.planType as PlanType;
		const depositMonths = Number(data.depositMonths);

		const ctv = findCtv(ctvId);

		if (!ctv || ctv.districtId !== Number(data.districtId)) {
			throw new Error("Select a district and CTV.");
		}

		const speed = listSpeeds(ctvId, accountTypeId).find((s) => s.id === serviceId);

		if (!speed) {
			throw new Error(
				"That speed is not offered for this location and account type. Reselect the speed.",
			);
		}

		const ipService = listIpServices().find(
			(ip) => ip.id === Number(data.ipServiceId) && ip.ipType === data.ipType,
		);

		if (!ipService) {
			throw new Error("Select a valid IP amount.");
		}

		const installFee = data.customInstallFee ? data.installFee : DEFAULT_INSTALL_FEE;

		let voice: (NonNullable<QuoteInput["voice"]> & { id: number }) | null = null;

		if (data.voiceEnabled) {
			const bundle = listVoiceBundles(serviceId).find(
				(b) => b.id === Number(data.voiceServiceId) && b.planType === data.voicePlanType,
			);

			if (!bundle) {
				throw new Error("No voice service is configured for this broadband service.");
			}

			const isPostpaid = bundle.planType === VOICE_PLAN.postpaid;

			voice = {
				id: bundle.id,
				name: bundle.name,
				planType: bundle.planType,
				price: bundle.price,
				deposit: bundle.deposit,
				lines: isPostpaid ? Math.min(data.voiceLines, bundle.maxLines) : 1,
				maxFreeLines: bundle.maxFreeLines,
				waiveDeposit: data.waiveVoiceDeposit,
			};
		}

		let netflix: (NonNullable<QuoteInput["netflix"]> & { id: number }) | null = null;

		if (data.netflixEnabled) {
			const service = findNetflixService(serviceId);

			if (!service) {
				throw new Error("Netflix is not offered with this speed.");
			}

			if (countFreeNetflixCards() < 1) {
				throw new Error("No free credit cards are available to create Netflix for this account.");
			}

			netflix = {
				id: service.id,
				name: service.name,
				deposit: service.deposit,
				waived: data.waiveNetflix,
			};
		}

		const quote = quoteOrder({
			installFee,
			discount: planType === "prepaid" ? 0 : data.discount,
			speed,
			depositMonths,
			voice,
			netflix,
		});

		const orderId = insertOrder({
			customerId: customer.id,
			planType,
			accountTypeId,
			ctvId,
			serviceId,
			servicePrice: speed.price,
			depositMonths,
			installationFee: quote.installFee,
			discount: quote.discount,
			deposit: quote.broadbandDeposit + quote.voiceCharges + quote.netflixDeposit,
			total: quote.total,
			ipServiceId: ipService.id,
			ipServicePrice: ipService.price,
			voiceServiceId: voice?.id ?? null,
			voiceLines: voice?.lines ?? null,
			netflixServiceId: netflix?.id ?? null,
			sellerId: context.user.id,
			sellerName: context.user.name,
			lines: quote.lines,
		});

		return { orderId };
	});

export const payOrderFn = createServerFn({ method: "POST" })
	.middleware([authMiddleware])
	.validator(validateWith(orderIdSchema))
	.handler(({ data, context }) => {
		const order = findOrderRow(data.orderId);

		if (!order || order.status_id !== ORDER_STATUS.pending) {
			throw new Error("Only orders awaiting payment can be paid.");
		}

		if (order.netflix_service_id && countFreeNetflixCards() < 1) {
			throw new Error(
				"Cannot take payment: no free credit cards are available to create Netflix for this account.",
			);
		}

		if (!markOrderPaid(data.orderId, context.user.id, context.user.name)) {
			throw new Error("This order was changed by someone else. Refresh and try again.");
		}

		return { orderId: data.orderId };
	});

export const cancelOrderFn = createServerFn({ method: "POST" })
	.middleware([authMiddleware])
	.validator(validateWith(orderIdSchema))
	.handler(({ data }) => {
		if (!markOrderCancelled(data.orderId)) {
			throw new Error("Only orders that have not been paid can be cancelled.");
		}

		return { orderId: data.orderId };
	});

export const activateOrderFn = createServerFn({ method: "POST" })
	.middleware([authMiddleware])
	.validator(validateWith(activateSchema))
	.handler(async ({ data, context }) => {
		const order = findOrderRow(data.orderId);

		if (!order) {
			throw new Error(`No invoice data found for order ${data.orderId}.`);
		}

		if (order.status_id !== ORDER_STATUS.paid) {
			throw new Error(`Order ${data.orderId} has not been paid for yet.`);
		}

		const customer = findCustomer(order.cust_id);

		if (customer?.blacklisted) {
			throw new Error("This customer is in the blacklist for non-payment.");
		}

		const fields = {
			username: data.username,
			smMac: data.smMac || null,
			routerMac: data.routerMac || null,
			wirelessMac: data.wirelessMac || null,
		};

		const conflict = findAccountConflict(fields);

		if (conflict) {
			throw new Error(conflict);
		}

		const accountId = activateOrder({
			...fields,
			orderId: order.id,
			customerId: order.cust_id,
			passwordHash: await Bun.password.hash(data.password),
			serviceId: order.service,
			planType: order.plan_type,
			depositMonths: order.deposit_months,
			assignNetflixCard: order.netflix_service_id !== null,
			createdBy: context.user.id,
		});

		return { orderId: order.id, accountId };
	});
