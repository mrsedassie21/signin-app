import type { ReactNode } from "react";

import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { Separator } from "#/components/ui/separator";

import { formatMoney } from "../lib/format";
import type { Quote } from "../lib/pricing";

type OrderSummaryProps = {
	quote: Quote;
	depositLabel: string;
	monthly: { speed: number; ip: number } | null;
	footer?: ReactNode;
};

export function OrderSummary({ quote, depositLabel, monthly, footer }: OrderSummaryProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Due today</CardTitle>
				<CardDescription>Collected by the cashier before activation.</CardDescription>
			</CardHeader>
			<CardContent>
				<dl className="grid gap-2 text-sm">
					<Row label="Installation fee" value={quote.installFee} />
					{quote.discount > 0 && <Row label="Discount" value={-quote.discount} />}
					<Row label={depositLabel} value={quote.broadbandDeposit} />
					{quote.voiceCharges > 0 && <Row label="Voice bundle" value={quote.voiceCharges} />}
					{quote.freeVoiceLines > 0 && (
						<div className="flex justify-between text-muted-foreground">
							<dt>Free voice lines</dt>
							<dd>{quote.freeVoiceLines}</dd>
						</div>
					)}
					{quote.netflixDeposit > 0 && <Row label="Netflix deposit" value={quote.netflixDeposit} />}
				</dl>
				<Separator className="my-4" />
				<div className="flex items-baseline justify-between">
					<span className="text-sm font-medium">Total</span>
					<span className="text-2xl font-semibold tabular-nums">{formatMoney(quote.total)}</span>
				</div>
				{monthly && (
					<p className="mt-3 text-xs text-muted-foreground">
						Then {formatMoney(monthly.speed + monthly.ip)} a month
						{monthly.ip > 0 && ` (includes ${formatMoney(monthly.ip)} for IP)`}.
					</p>
				)}
			</CardContent>
			{footer && <CardFooter>{footer}</CardFooter>}
		</Card>
	);
}

function Row({ label, value }: { label: string; value: number }) {
	return (
		<div className="flex justify-between gap-4">
			<dt className="text-muted-foreground">{label}</dt>
			<dd className="tabular-nums">{formatMoney(value)}</dd>
		</div>
	);
}
