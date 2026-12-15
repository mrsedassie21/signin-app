import { describe, expect, test } from "bun:test";

import { VOICE_PLAN } from "../types";
import { quoteOrder } from "./pricing";
import type { QuoteInput } from "./pricing";

const base: QuoteInput = {
	installFee: 80,
	discount: 0,
	speed: { name: "25 MB Smart Broadband", price: 75 },
	depositMonths: 1,
	voice: null,
	netflix: null,
};

describe("quoteOrder", () => {
	test("installation fee plus one month deposit", () => {
		const quote = quoteOrder(base);

		expect(quote.total).toBe(155);
		expect(quote.lines.map((line) => line.subtotal)).toEqual([80, 75]);
	});

	test("discount never exceeds the installation fee", () => {
		const quote = quoteOrder({ ...base, discount: 500 });

		expect(quote.discount).toBe(80);
		expect(quote.serviceTotal).toBe(0);
		expect(quote.total).toBe(75);
	});

	test("no deposit leaves out the deposit line", () => {
		const quote = quoteOrder({ ...base, depositMonths: 0 });

		expect(quote.lines).toHaveLength(1);
		expect(quote.total).toBe(80);
	});

	test("postpaid voice charges price and deposit per billable line after free lines", () => {
		const quote = quoteOrder({
			...base,
			voice: {
				name: "Smart Voice",
				planType: VOICE_PLAN.postpaid,
				price: 25,
				deposit: 50,
				lines: 3,
				maxFreeLines: 1,
				waiveDeposit: false,
			},
		});

		expect(quote.freeVoiceLines).toBe(1);
		expect(quote.voiceCharges).toBe(150);
		expect(quote.total).toBe(305);
		expect(quote.lines.map((line) => line.name)).toEqual([
			"Broadband Installation Fee",
			"25 MB Smart Broadband - Deposit",
			"Smart Voice - Service",
			"Smart Voice - Deposit",
			"Smart Voice - Free Line",
		]);
	});

	test("waived voice deposit still charges the service price", () => {
		const quote = quoteOrder({
			...base,
			voice: {
				name: "Smart Voice",
				planType: VOICE_PLAN.postpaid,
				price: 25,
				deposit: 50,
				lines: 2,
				maxFreeLines: null,
				waiveDeposit: true,
			},
		});

		expect(quote.voiceCharges).toBe(50);
	});

	test("prepaid voice is a single line with no deposit", () => {
		const quote = quoteOrder({
			...base,
			voice: {
				name: "Smart Voice Prepaid",
				planType: VOICE_PLAN.prepaid,
				price: 10,
				deposit: 99,
				lines: 4,
				maxFreeLines: 2,
				waiveDeposit: false,
			},
		});

		expect(quote.voiceCharges).toBe(10);
		expect(quote.freeVoiceLines).toBe(0);
	});

	test("waived netflix keeps a zero line so activation knows to create it", () => {
		const quote = quoteOrder({
			...base,
			netflix: { name: "Netflix Standard", deposit: 36, waived: true },
		});

		expect(quote.netflixDeposit).toBe(0);
		expect(quote.lines.at(-1)?.name).toBe("Netflix Standard - Deposit (waived)");
	});

	test("avoids floating point drift", () => {
		const quote = quoteOrder({
			...base,
			installFee: 0.1,
			speed: { name: "x", price: 0.2 },
			depositMonths: 1,
		});

		expect(quote.total).toBe(0.3);
	});
});
