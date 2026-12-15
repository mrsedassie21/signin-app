import type { ReactNode } from "react";

import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";

export type SelectOption = { value: string; label: ReactNode };

type OptionSelectProps = {
	options: ReadonlyArray<SelectOption>;
	value: string;
	onValueChange: (value: string) => void;
	onBlur?: () => void;
	placeholder?: string;
	id?: string;
	name?: string;
	invalid?: boolean;
	disabled?: boolean | undefined;
	"aria-label"?: string;
};

export function OptionSelect({
	options,
	value,
	onValueChange,
	onBlur,
	placeholder,
	id,
	name,
	invalid,
	disabled,
	"aria-label": ariaLabel,
}: OptionSelectProps) {
	return (
		<Select
			items={options}
			value={value === "" ? null : value}
			onValueChange={(next) => onValueChange(next ?? "")}
			name={name}
			disabled={disabled}
		>
			<SelectTrigger
				id={id}
				onBlur={onBlur}
				aria-invalid={invalid}
				aria-label={ariaLabel}
				className="w-full"
			>
				<SelectValue placeholder={placeholder} />
			</SelectTrigger>
			<SelectContent className="w-auto min-w-(--anchor-width)">
				<SelectGroup>
					{placeholder && <SelectItem value={null}>{placeholder}</SelectItem>}
					{options.map((option) => (
						<SelectItem key={option.value} value={option.value}>
							{option.label}
						</SelectItem>
					))}
				</SelectGroup>
			</SelectContent>
		</Select>
	);
}
