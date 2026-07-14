"use client";

import * as TooltipPrimitive from "@radix-ui/react-tooltip";

interface TooltipProps {
	children: React.ReactNode;
	content: string;
}

export function Tooltip({ children, content }: TooltipProps) {
	return (
		<TooltipPrimitive.Provider delayDuration={300}>
			<TooltipPrimitive.Root>
				<TooltipPrimitive.Trigger asChild>
					{children}
				</TooltipPrimitive.Trigger>
				<TooltipPrimitive.Portal>
					<TooltipPrimitive.Content
						side="top"
						sideOffset={4}
						className="z-50 rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-text-primary shadow-md"
					>
						{content}
						<TooltipPrimitive.Arrow className="fill-surface" />
					</TooltipPrimitive.Content>
				</TooltipPrimitive.Portal>
			</TooltipPrimitive.Root>
		</TooltipPrimitive.Provider>
	);
}
