import * as React from "react";
import {
	format,
	getMonth,
	getYear,
	isValid,
	setMonth,
	setYear,
} from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

interface DatePickerProps {
	value: Date | null;
	onChange: (date: Date) => void;
	startYear?: number;
	endYear?: number;
	maxDate?: Date;
	placeholder?: string;
}

const toValidDate = (d: Date | null | undefined): Date | null =>
	d && isValid(d) ? d : null;

const clampYear = (year: number, startYear: number, endYear: number) =>
	Math.min(Math.max(year, startYear), endYear);

export function DatePicker({
	value,
	onChange,
	startYear = getYear(new Date()) - 100,
	endYear = getYear(new Date()),
	maxDate,
	placeholder = "Select date",
}: DatePickerProps) {
	const [open, setOpen] = React.useState(false);
	const [date, setDate] = React.useState<Date | null>(() => toValidDate(value));
	const [viewDate, setViewDate] = React.useState<Date>(() => {
		const valid = toValidDate(value);
		if (valid) return valid;
		const now = new Date();
		return setYear(now, clampYear(getYear(now), startYear, endYear));
	});

	React.useEffect(() => {
		const valid = toValidDate(value);
		setDate(valid);
		if (valid) {
			setViewDate(valid);
		}
	}, [value]);

	const months = [
		"January",
		"February",
		"March",
		"April",
		"May",
		"June",
		"July",
		"August",
		"September",
		"October",
		"November",
		"December",
	];
	const years = Array.from(
		{ length: Math.max(endYear - startYear + 1, 1) },
		(_, i) => endYear - i,
	);

	const currentViewYear = getYear(viewDate);
	const selectedYearValue = years.includes(currentViewYear)
		? currentViewYear.toString()
		: undefined;

	const handleMonthChange = (month: string) => {
		const nextView = setMonth(viewDate, months.indexOf(month));
		if (isValid(nextView)) {
			setViewDate(nextView);
			if (date) {
				const nextDate = setMonth(date, months.indexOf(month));
				if (isValid(nextDate)) {
					setDate(nextDate);
					onChange(nextDate);
				}
			}
		}
	};

	const handleYearChange = (year: string) => {
		const parsedYear = parseInt(year, 10);
		const nextView = setYear(viewDate, parsedYear);
		if (isValid(nextView)) {
			setViewDate(nextView);
			if (date) {
				const nextDate = setYear(date, parsedYear);
				if (isValid(nextDate)) {
					setDate(nextDate);
					onChange(nextDate);
				}
			}
		}
	};

	const handleSelect = (selectedDate: Date | undefined) => {
		if (selectedDate && isValid(selectedDate)) {
			setDate(selectedDate);
			setViewDate(selectedDate);
			onChange(selectedDate);
		}
	};

	const handleConfirm = () => {
		if (date && isValid(date)) {
			onChange(date);
			setOpen(false);
		}
	};

	const handleCancel = () => {
		setDate(toValidDate(value));
		setOpen(false);
	};

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<button
					type="button"
					className="select-trigger row-flex-btwn w-full gap-4 text-left font-normal cursor-pointer"
				>
					{date && isValid(date) ? (
						<span>{format(date, "PPP")}</span>
					) : (
						<span className="mt-0.5 text-placeholder font-light">
							{placeholder}
						</span>
					)}
					<CalendarIcon className="mr-0.5 size-5 text-placeholder shrink-0" />
				</button>
			</PopoverTrigger>
			<PopoverContent
				align="start"
				collisionPadding={12}
				className="w-[var(--radix-popover-trigger-width)] max-sm:w-[var(--radix-popover-trigger-width)] max-h-[calc(var(--radix-popover-content-available-height)-16px)] overflow-y-auto p-2.5 z-[999]"
			>
				<div className="row-flex-btwn gap-2 pb-2 w-full">
					<Select
						onValueChange={handleMonthChange}
						value={months[getMonth(viewDate)]}
					>
						<SelectTrigger className="flex-1 w-full">
							<SelectValue placeholder="Month" />
						</SelectTrigger>
						<SelectContent>
							{months.map((month) => (
								<SelectItem key={month} value={month}>
									{month}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<Select onValueChange={handleYearChange} value={selectedYearValue}>
						<SelectTrigger className="flex-1 w-full">
							<SelectValue placeholder="Year" />
						</SelectTrigger>
						<SelectContent>
							{years.map((year) => (
								<SelectItem key={year} value={year.toString()}>
									{year}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>

				<Calendar
					mode="single"
					selected={toValidDate(date) || undefined}
					onSelect={handleSelect}
					initialFocus
					month={viewDate}
					onMonthChange={(newMonth) => {
						if (isValid(newMonth)) {
							setViewDate(newMonth);
						}
					}}
					disabled={maxDate ? { after: maxDate } : undefined}
					className="w-full p-0"
				/>

				{/* <div className="sticky bottom-0 bg-popover mt-2 pt-2 border-t border-border flex items-center justify-end gap-2"> */}
				<div className="bg-popover mt-2 pt-2 border-t border-border flex items-center justify-end gap-2">
					<button
						type="button"
						onClick={handleCancel}
						className="px-3 py-1.5 text-xs font-medium rounded-md border border-border text-foreground hover:bg-background-100 transition cursor-pointer"
					>
						Cancel
					</button>
					<button
						type="button"
						onClick={handleConfirm}
						disabled={!date || !isValid(date)}
						className="px-3 py-1.5 text-xs font-semibold rounded-md bg-secondary text-secondary-foreground hover:opacity-90 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
					>
						Confirm
					</button>
				</div>
			</PopoverContent>
		</Popover>
	);
}
