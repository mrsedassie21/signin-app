const money = new Intl.NumberFormat("en-US", {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2,
});

export function formatMoney(amount: number) {
	return `${amount < 0 ? "-" : ""}$${money.format(Math.abs(amount))}`;
}

const dateTime = new Intl.DateTimeFormat("en-US", {
	dateStyle: "medium",
	timeStyle: "short",
});

export function formatDateTime(sqliteUtc: string) {
	return dateTime.format(new Date(`${sqliteUtc.replace(" ", "T")}Z`));
}

export function formatOrderNumber(id: number) {
	return `#${String(id).padStart(6, "0")}`;
}
