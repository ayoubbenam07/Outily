import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "neutral" | "solid" | "outline";
}

export function Badge({
  className,
  variant = "neutral",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
        variant === "neutral" && "bg-[#F4F4F5] text-[#111111]",
        variant === "solid" && "bg-[#111111] text-white",
        variant === "outline" &&
          "border border-[#E4E4E7] bg-white text-[#52525B]",
        className
      )}
      {...props}
    />
  );
}
