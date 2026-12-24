import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", error, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        suppressHydrationWarning
        className={cn(
          "flex h-10 w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-[#111111] placeholder:text-[#A1A1AA] transition-colors focus:outline-none focus:ring-1 focus:ring-[#111111] focus:border-[#111111] disabled:cursor-not-allowed disabled:bg-[#F9FAFB] disabled:text-[#A1A1AA]",
          error ? "border-[#EF4444] focus:ring-[#EF4444] focus:border-[#EF4444]" : "border-[#E4E4E7]",
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";
