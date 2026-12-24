import { cn, formatDzd } from "@/lib/utils";

interface PriceDzdProps {
  amount: number;
  compareAt?: number | null;
  className?: string;
  compareClassName?: string;
}

export function PriceDzd({
  amount,
  compareAt,
  className,
  compareClassName,
}: PriceDzdProps) {
  return (
    <span dir="ltr" className="inline-flex items-baseline gap-2 tabular-nums">
      <span className={cn("font-semibold text-[#111111]", className)}>
        {formatDzd(amount)}
      </span>
      {compareAt != null && compareAt > amount && (
        <span
          className={cn(
            "text-xs text-[#A1A1AA] line-through",
            compareClassName
          )}
        >
          {formatDzd(compareAt)}
        </span>
      )}
    </span>
  );
}
