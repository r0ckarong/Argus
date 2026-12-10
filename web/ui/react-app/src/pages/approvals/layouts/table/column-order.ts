import { COLUMN_IDS } from '@/pages/approvals/layouts/table/columns';

export type ColumnLayout = {
	order: string[];
	hidden: string[];
};

/**
 * Merges a persisted column order with the known columns.
 *
 * Unknown (and duplicate) IDs are dropped, and any column missing from `storedOrder`
 * (i.e. one added in a later release) is inserted at its position in the column
 * definitions rather than appended to the end.
 *
 * @param storedOrder - The persisted order of column IDs.
 * @returns The order of every known column ID.
 */
export const mergeColumnOrder = (storedOrder: string[]): string[] => {
	const known = new Set(COLUMN_IDS);
	const order = [...new Set(storedOrder.filter((id) => known.has(id)))];

	// Insert missing columns after the column they follow in the definitions.
	let insertAt = 0;
	for (const id of COLUMN_IDS) {
		const index = order.indexOf(id);
		if (index !== -1) {
			insertAt = index + 1;
			continue;
		}

		order.splice(insertAt, 0, id);
		insertAt++;
	}

	return order;
};

export const visibilityFromHiddenColumns = (
	hidden: readonly string[],
): Record<string, boolean> =>
	COLUMN_IDS.reduce<Record<string, boolean>>((visibility, id) => {
		visibility[id] = !hidden.includes(id);
		return visibility;
	}, {});

const isStringArray = (value: unknown): value is string[] =>
	Array.isArray(value) && value.every((id) => typeof id === 'string');

export const parseColumnLayout = (
	value: string | null,
): ColumnLayout | null => {
	if (!value) return null;
	const layout: unknown = JSON.parse(value);
	if (
		!layout ||
		typeof layout !== 'object' ||
		!('order' in layout) ||
		!('hidden' in layout)
	)
		return null;

	const order = layout.order;
	const hiddenIDs = layout.hidden;
	if (!isStringArray(order) || !isStringArray(hiddenIDs)) return null;

	const hidden = COLUMN_IDS.filter((id) => hiddenIDs.includes(id));
	if (hidden.length === COLUMN_IDS.length) return null;

	return {
		order: mergeColumnOrder(order),
		hidden,
	};
};

export const columnLayoutParam = (
	layout: ColumnLayout,
	defaults: ColumnLayout,
): string | null => {
	const hidden = COLUMN_IDS.filter((id) => layout.hidden.includes(id));
	const defaultHidden = COLUMN_IDS.filter((id) => defaults.hidden.includes(id));
	if (
		layout.order.every((id, index) => id === defaults.order[index]) &&
		layout.order.length === defaults.order.length &&
		hidden.every((id, index) => id === defaultHidden[index]) &&
		hidden.length === defaultHidden.length
	)
		return null;
	return JSON.stringify({ order: layout.order, hidden });
};
