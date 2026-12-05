import * as React from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface MultiSelectOption {
	label: string;
	value: string;
}

interface MultiSelectComboboxProps {
	options: readonly MultiSelectOption[];
	value: string[];
	onChange: (nextValue: string[]) => void;
	onToggleOption?: (optionValue: string) => void;
	onBlur?: () => void;
	placeholder?: string;
	searchPlaceholder?: string;
	emptyText?: string;
	exclusiveValue?: string;
	className?: string;
}

export function MultiSelectCombobox({
	options,
	value,
	onChange,
	onToggleOption,
	onBlur,
	placeholder = "Select options",
	searchPlaceholder = "Search...",
	emptyText = "No options found.",
	exclusiveValue,
	className,
}: MultiSelectComboboxProps) {
	const [open, setOpen] = React.useState(false);
	const [query, setQuery] = React.useState("");

	const selectedOptions = React.useMemo(
		() => options.filter((opt) => value.includes(opt.value)),
		[options, value],
	);

	const filteredOptions = React.useMemo(() => {
		const trimmed = query.trim().toLowerCase();
		if (!trimmed) return options;
		return options.filter((opt) =>
			opt.label.toLowerCase().includes(trimmed),
		);
	}, [options, query]);

	const handleSelect = (optionValue: string) => {
		if (onToggleOption) {
			onToggleOption(optionValue);
			return;
		}
		if (value.includes(optionValue)) {
			onChange(value.filter((v) => v !== optionValue));
		} else {
			onChange([...value, optionValue]);
		}
	};

	const handleRemove = (
		e: React.MouseEvent<HTMLButtonElement>,
		optionValue: string,
	) => {
		e.stopPropagation();
		onChange(value.filter((v) => v !== optionValue));
	};

	return (
		<Popover
			open={open}
			onOpenChange={(nextOpen) => {
				setOpen(nextOpen);
				if (!nextOpen) {
					setQuery("");
					onBlur?.();
				}
			}}
		>
			<PopoverTrigger asChild>
				<button
					type="button"
					role="combobox"
					aria-expanded={open}
					className={cn(
						"flex min-h-11 w-full items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-2 text-left text-sm transition focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer",
						className,
					)}
				>
					<div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0">
						{selectedOptions.length === 0 ? (
							<span className="text-placeholder font-light">{placeholder}</span>
						) : (
							selectedOptions.map((opt) => (
								<span
									key={opt.value}
									className={cn(
										"inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium",
										opt.value === exclusiveValue
											? "bg-accent text-foreground font-semibold"
											: "bg-background-100 text-foreground",
									)}
								>
									<span>{opt.label}</span>
									<button
										type="button"
										aria-label={`Remove ${opt.label}`}
										onClick={(e) => handleRemove(e, opt.value)}
										className="rounded-full p-0.5 hover:bg-black/10 transition cursor-pointer"
									>
										<X className="size-3" />
									</button>
								</span>
							))
						)}
					</div>
					<ChevronDown className="size-4 shrink-0 text-foreground-100 opacity-70" />
				</button>
			</PopoverTrigger>
			<PopoverContent
				align="start"
				collisionPadding={12}
				onWheel={(e) => e.stopPropagation()}
				onTouchMove={(e) => e.stopPropagation()}
				className="w-[var(--radix-popover-trigger-width)] max-sm:w-[var(--radix-popover-trigger-width)] p-0 z-[1000]"
			>
				<div className="flex items-center gap-2 border-b border-border px-3 py-2">
					<Search className="size-4 shrink-0 text-foreground-100" />
					<input
						type="text"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						placeholder={searchPlaceholder}
						className="w-full bg-transparent text-sm text-foreground placeholder:text-placeholder focus:outline-none"
					/>
				</div>

				<div className="max-h-[min(var(--radix-popover-content-available-height),14rem)] overflow-y-auto overscroll-contain p-1">
					{filteredOptions.length === 0 ? (
						<p className="py-4 text-center text-xs text-foreground-100">
							{emptyText}
						</p>
					) : (
						filteredOptions.map((opt) => {
							const isSelected = value.includes(opt.value);
							return (
								<button
									key={opt.value}
									type="button"
									onClick={() => handleSelect(opt.value)}
									className={cn(
										"flex w-full items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-left text-sm transition cursor-pointer",
										isSelected
											? "bg-accent/30 text-foreground font-medium"
											: "text-foreground hover:bg-background-100",
									)}
								>
									<span>{opt.label}</span>
									<span
										className={cn(
											"flex size-4 items-center justify-center rounded-sm border",
											isSelected
												? "border-accent bg-accent text-foreground"
												: "border-input-100 bg-background",
										)}
									>
										{isSelected && <Check className="size-3 stroke-[2.5]" />}
									</span>
								</button>
							);
						})
					)}
				</div>
			</PopoverContent>
		</Popover>
	);
}
