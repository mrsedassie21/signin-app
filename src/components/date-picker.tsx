import { format, parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";
import type { ChangeEvent } from "react";
import { useState } from "react";
import type { DropdownProps } from "react-day-picker";

import { Button } from "#/components/ui/button";
import { Calendar } from "#/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "#/components/ui/popover";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";

const ISO_DATE = "yyyy-MM-dd";
const EARLIEST = "1900-01-01";

type DatePickerProps = {
	/** The chosen day as `yyyy-MM-dd`, or an empty string when nothing is chosen. */
	value: string;
	onValueChange: (value: string) => void;
	onBlur?: () => void;
	placeholder?: string;
	min?: string;
	max?: string;
	id?: string;
	invalid?: boolean;
	disabled?: boolean;
	"aria-label"?: string;
};

export function DatePicker({
	value,
	onValueChange,
	onBlur,
	placeholder = "Pick a date",
	min = EARLIEST,
	max,
	id,
	invalid,
	disabled,
	"aria-label": ariaLabel,
}: DatePickerProps) {
	const [open, setOpen] = useState(false);
	const selected = toDate(value);
	const earliest = parseISO(min);
	const latest = max ? parseISO(max) : undefined;
	const shownMonth = selected ?? latest;

	return (
		<Popover
			modal
			open={open}
			onOpenChange={(next) => {
				setOpen(next);
				if (!next) onBlur?.();
			}}
		>
			<PopoverTrigger
				render={
					<Button
						id={id}
						type="button"
						variant="outline"
						aria-invalid={invalid}
						aria-label={ariaLabel}
						disabled={disabled}
						className="w-full justify-between"
					/>
				}
			>
				{selected ? (
					<span className="font-normal">{format(selected, "d MMM yyyy")}</span>
				) : (
					<span className="font-normal text-muted-foreground">{placeholder}</span>
				)}
				<CalendarIcon data-icon="inline-end" className="text-muted-foreground" />
			</PopoverTrigger>
			<PopoverContent align="start" className="w-auto p-0">
				<Calendar
					mode="single"
					captionLayout="dropdown"
					selected={selected}
					{...(shownMonth && { defaultMonth: shownMonth })}
					startMonth={earliest}
					{...(latest && { endMonth: latest })}
					components={{ Dropdown: CalendarDropdown }}
					disabled={latest ? { before: earliest, after: latest } : { before: earliest }}
					onSelect={(date) => {
						onValueChange(date ? format(date, ISO_DATE) : "");
						setOpen(false);
					}}
				/>
			</PopoverContent>
		</Popover>
	);
}

function toDate(value: string) {
	if (!value) return undefined;
	const date = parseISO(value);
	return Number.isNaN(date.getTime()) ? undefined : date;
}

function CalendarDropdown({
	options = [],
	value,
	onChange,
	disabled,
	"aria-label": ariaLabel,
}: DropdownProps) {
	const items = options.map((option) => ({ ...option, value: String(option.value) }));

	return (
		<Select
			items={items}
			value={String(value)}
			disabled={disabled}
			onValueChange={(next) => {
				// The calendar only reads `target.value`, as it expects a native select.
				onChange?.({ target: { value: next } } as ChangeEvent<HTMLSelectElement>);
			}}
		>
			<SelectTrigger size="sm" aria-label={ariaLabel} className="relative">
				<SelectValue />
			</SelectTrigger>
			<SelectContent>
				<SelectGroup>
					{items.map((item) => (
						<SelectItem key={item.value} value={item.value} disabled={item.disabled}>
							{item.label}
						</SelectItem>
					))}
				</SelectGroup>
			</SelectContent>
		</Select>
	);
}
