import { z } from 'zod';
import {
	approvalsToolbarViewOptions,
	type CardTimestampType,
	type HideName,
	type ToolbarViewOption,
	toolbarHideOptions,
	toolbarTimestampOptions,
} from '@/constants/toolbar';
import { COLUMN_IDS } from '@/pages/approvals/layouts/table/columns';

const HIDE_NAMES = toolbarHideOptions.map(({ key }) => key) as [
	HideName,
	...HideName[],
];
const TIMESTAMP_NAMES = toolbarTimestampOptions.map(({ key }) => key) as [
	CardTimestampType,
	...CardTimestampType[],
];
const VIEW_VALUES = approvalsToolbarViewOptions.map(({ value }) => value) as [
	ToolbarViewOption,
	...ToolbarViewOption[],
];

export const defaultsSchema = z.object({
	hide: z.array(z.enum(HIDE_NAMES)),
	timestamps: z.array(z.enum(TIMESTAMP_NAMES)),
	view: z.enum(VIEW_VALUES),
	columns_order: z
		.array(z.string())
		.refine(
			(ids) =>
				ids.length === COLUMN_IDS.length &&
				new Set(ids).size === COLUMN_IDS.length &&
				COLUMN_IDS.every((id) => ids.includes(id)),
		),
	columns_hidden: z
		.array(z.string())
		.refine(
			(ids) =>
				new Set(ids).size === ids.length &&
				ids.every((id) => COLUMN_IDS.includes(id)) &&
				ids.length < COLUMN_IDS.length,
		),
});

export type DefaultsFormValues = z.infer<typeof defaultsSchema>;
