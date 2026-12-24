import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "flex min-h-[88px] w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#A1A1AA] transition-colors focus:outline-none focus:ring-1 focus:ring-[#111111] focus:border-[#111111] disabled:cursor-not-allowed disabled:bg-[#F9FAFB]",
          error ? "border-[#EF4444]" : "border-[#E4E4E7]",
          className
        )}
        {...props}
      />
    );
  }
);

Textarea.displayName = "Textarea";
