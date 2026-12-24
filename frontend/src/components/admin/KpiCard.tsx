import { cn } from "@/lib/utils";

interface KpiCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  delta?: number;
  className?: string;
}

export function KpiCard({
  label,
  value,
  sublabel,
  delta,
  className,
}: KpiCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[#E4E4E7] bg-white p-5",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#A1A1AA]">
          {label}
        </p>
        {typeof delta === "number" && (
          <span className="rounded-full bg-[#F4F4F5] px-2 py-0.5 text-[10px] font-semibold text-[#111111] tabular-nums">
            {delta >= 0 ? `+${delta}%` : `${delta}%`}
          </span>
        )}
      </div>
      <p className="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#111111] tabular-nums">
        {value}
      </p>
      {sublabel && (
        <p className="mt-1 text-xs text-[#52525B]">{sublabel}</p>
      )}
    </div>
  );
}
