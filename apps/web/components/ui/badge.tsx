import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "secondary" | "success" | "destructive";
}

const variantClasses: Record<NonNullable<BadgeProps["variant"]>, string> = {
  default: "bg-violet-600/20 text-violet-400 border-violet-700/50",
  secondary: "bg-gray-700/50 text-gray-300 border-gray-600",
  success: "bg-green-600/20 text-green-400 border-green-700/50",
  destructive: "bg-red-600/20 text-red-400 border-red-700/50",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps): React.JSX.Element {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}
