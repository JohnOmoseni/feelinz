import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const bubbleVariants = cva("group relative flex w-full flex-col", {
	variants: {
		variant: {
			sent: "items-end",
			received: "items-start",
		},
	},
	defaultVariants: {
		variant: "received",
	},
});

const bubbleContentVariants = cva(
	"relative max-w-[85%] sm:max-w-[75%] px-4 sm:px-5 py-3 sm:py-3.5 text-sm sm:text-base leading-relaxed break-words",
	{
		variants: {
			variant: {
				sent: "rounded-2xl rounded-tr-sm bg-warning-bg text-foreground",
				received: "rounded-2xl rounded-tl-sm bg-background-100 text-foreground",
			},
		},
		defaultVariants: {
			variant: "received",
		},
	},
);

export interface BubbleProps
	extends React.HTMLAttributes<HTMLDivElement>,
		VariantProps<typeof bubbleVariants> {}

const Bubble = React.forwardRef<HTMLDivElement, BubbleProps>(
	({ className, variant, ...props }, ref) => (
		<div
			ref={ref}
			data-variant={variant}
			className={cn(bubbleVariants({ variant }), className)}
			{...props}
		/>
	),
);
Bubble.displayName = "Bubble";

export interface BubbleContentProps
	extends React.HTMLAttributes<HTMLDivElement>,
		VariantProps<typeof bubbleContentVariants> {}

const BubbleContent = React.forwardRef<HTMLDivElement, BubbleContentProps>(
	({ className, variant, ...props }, ref) => (
		<div
			ref={ref}
			className={cn(bubbleContentVariants({ variant }), className)}
			{...props}
		/>
	),
);
BubbleContent.displayName = "BubbleContent";

const BubbleFooter = React.forwardRef<
	HTMLDivElement,
	React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof bubbleVariants>
>(({ className, variant, ...props }, ref) => (
	<div
		ref={ref}
		className={cn(
			"mt-1 text-xs text-foreground-100 font-normal",
			variant === "sent" ? "text-right pr-1" : "text-left pl-1",
			className,
		)}
		{...props}
	/>
));
BubbleFooter.displayName = "BubbleFooter";

const BubbleReactions = React.forwardRef<
	HTMLDivElement,
	React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof bubbleVariants>
>(({ className, variant, ...props }, ref) => (
	<div
		ref={ref}
		className={cn(
			"mt-1.5 flex flex-wrap items-center gap-1",
			variant === "sent" ? "justify-end pr-1" : "justify-start pl-1",
			className,
		)}
		{...props}
	/>
));
BubbleReactions.displayName = "BubbleReactions";

export interface BubbleReactionProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	emoji: string;
	count?: number;
	active?: boolean;
}

const BubbleReaction = React.forwardRef<HTMLButtonElement, BubbleReactionProps>(
	({ className, emoji, count, active = false, ...props }, ref) => (
		<button
			ref={ref}
			type="button"
			className={cn(
				"inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs leading-none transition",
				active
					? "border-accent bg-accent/30 text-foreground font-semibold"
					: "border-border bg-background text-foreground hover:bg-background-subtle",
				className,
			)}
			{...props}
		>
			<span>{emoji}</span>
			{count != null && count > 1 && (
				<span className="tabular-nums text-[11px] text-foreground-100">
					{count}
				</span>
			)}
		</button>
	),
);
BubbleReaction.displayName = "BubbleReaction";

export {
	Bubble,
	BubbleContent,
	BubbleFooter,
	BubbleReactions,
	BubbleReaction,
};

