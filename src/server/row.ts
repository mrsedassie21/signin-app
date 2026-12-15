export function required<T>(row: T | null | undefined): T {
	if (row === null || row === undefined) {
		throw new Error("Expected a row, but the query returned none.");
	}

	return row;
}
