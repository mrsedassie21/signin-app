import { VOICE_PLAN } from "../types";
import type { VoicePlanType } from "../types";

export type QuoteInput = {
	installFee: number;
	discount: number;
	speed: { name: string; price: number } | null;
	depositMonths: number;
	voice: {
		name: string;
		planType: VoicePlanType;
		price: number;
		deposit: number;
		lines: number;
		maxFreeLines: number | null;
		waiveDeposit: boolean;
	} | null;
	netflix: { name: string; deposit: number; waived: boolean } | null;
};

export type QuoteLine = {
	name: string;
	unitPrice: number;
	quantity: number;
	discount: number;
	subtotal: number;
};

export type Quote = {
	lines: Array<QuoteLine>;
	installFee: number;
	discount: number;
	serviceTotal: number;
	broadbandDeposit: number;
	voiceCharges: number;
	netflixDeposit: number;
	freeVoiceLines: number;
	total: number;
};

const toCents = (amount: number) => Math.round(amount * 100);
const toDollars = (cents: number) => cents / 100;

export function quoteOrder(input: QuoteInput): Quote {
	const installCents = Math.max(toCents(input.installFee), 0);
	const discountCents = Math.min(Math.max(toCents(input.discount), 0), installCents);
	const months = Math.max(Math.trunc(input.depositMonths), 0);

	const lines: Array<QuoteLine> = [
		{
			name: "Broadband Installation Fee",
			unitPrice: toDollars(installCents),
			quantity: 1,
			discount: toDollars(discountCents),
			subtotal: toDollars(installCents - discountCents),
		},
	];

	let depositCents = 0;

	if (input.speed && months > 0) {
		const priceCents = toCents(input.speed.price);
		depositCents = priceCents * months;
		lines.push({
			name: `${input.speed.name} - Deposit`,
			unitPrice: toDollars(priceCents),
			quantity: months,
			discount: 0,
			subtotal: toDollars(depositCents),
		});
	}

	let voiceCents = 0;
	let freeLines = 0;

	if (input.voice) {
		const { voice } = input;
		const isPostpaid = voice.planType === VOICE_PLAN.postpaid;
		const lineCount = Math.max(Math.trunc(voice.lines), 1);

		freeLines =
			isPostpaid && voice.maxFreeLines !== null
				? Math.min(Math.max(voice.maxFreeLines, 0), lineCount)
				: 0;

		const billable = isPostpaid ? lineCount - freeLines : 1;
		const priceCents = toCents(voice.price);
		const voiceDepositCents = isPostpaid && !voice.waiveDeposit ? toCents(voice.deposit) : 0;

		if (billable > 0) {
			lines.push({
				name: `${voice.name} - Service`,
				unitPrice: toDollars(priceCents),
				quantity: billable,
				discount: 0,
				subtotal: toDollars(priceCents * billable),
			});

			if (voiceDepositCents > 0) {
				lines.push({
					name: `${voice.name} - Deposit`,
					unitPrice: toDollars(voiceDepositCents),
					quantity: billable,
					discount: 0,
					subtotal: toDollars(voiceDepositCents * billable),
				});
			}
		}

		if (freeLines > 0) {
			lines.push({
				name: `${voice.name} - Free Line`,
				unitPrice: 0,
				quantity: freeLines,
				discount: 0,
				subtotal: 0,
			});
		}

		voiceCents = (priceCents + voiceDepositCents) * billable;
	}

	let netflixCents = 0;

	if (input.netflix) {
		netflixCents = input.netflix.waived ? 0 : toCents(input.netflix.deposit);
		lines.push({
			name: input.netflix.waived
				? `${input.netflix.name} - Deposit (waived)`
				: `${input.netflix.name} - Deposit`,
			unitPrice: toDollars(netflixCents),
			quantity: 1,
			discount: 0,
			subtotal: toDollars(netflixCents),
		});
	}

	const serviceCents = installCents - discountCents;

	return {
		lines,
		installFee: toDollars(installCents),
		discount: toDollars(discountCents),
		serviceTotal: toDollars(serviceCents),
		broadbandDeposit: toDollars(depositCents),
		voiceCharges: toDollars(voiceCents),
		netflixDeposit: toDollars(netflixCents),
		freeVoiceLines: freeLines,
		total: toDollars(serviceCents + depositCents + voiceCents + netflixCents),
	};
}
