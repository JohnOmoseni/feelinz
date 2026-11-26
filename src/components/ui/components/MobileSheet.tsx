import { ReactNode } from "react";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface MobileSheetProps {
	open: boolean;
	onClose: () => void;
	title?: string;
	description?: string;
	showCloseIcon?: boolean;
	className?: string;
	children: ReactNode;
}

export function MobileSheet({
	open,
	onClose,
	title,
	description,
	showCloseIcon = true,
	className,
	children,
}: MobileSheetProps) {
	return (
		<Sheet
			open={open}
			onOpenChange={(isOpen) => {
				if (!isOpen) onClose();
			}}
		>
			<SheetContent
				side="bottom"
				onClose={onClose}
				showCloseIcon={showCloseIcon}
				closeOnOverlayClick={false}
				onEscapeKeyDown={(e) => e.preventDefault()}
				className={cn(
					"inset-x-4 bottom-4 rounded-2xl border border-border max-h-[85svh] overflow-y-auto px-4 pb-6 pt-5",
					className,
				)}
			>
				{(title || description) && (
					<SheetHeader className="mb-2">
						{title && <SheetTitle>{title}</SheetTitle>}
						{description && (
							<SheetDescription>{description}</SheetDescription>
						)}
					</SheetHeader>
				)}
				{children}
			</SheetContent>
		</Sheet>
	);
}

