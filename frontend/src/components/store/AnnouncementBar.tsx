"use client";

import { useTranslation } from "@/lib/i18n/useTranslation";

export function AnnouncementBar({ customText }: { customText?: string }) {
  const { t } = useTranslation();
  const text = customText || t.announcement;

  return (
    <div
      dir="ltr"
      className="relative flex h-8 w-full items-center overflow-hidden bg-[#111111] text-[10px] font-medium uppercase tracking-[0.08em] text-white sm:h-9 sm:text-[11px]"
    >
      <div className="animate-marquee items-center">
        {[0, 1, 2, 3].map((idx) => (
          <span key={`a-${idx}`} dir="auto" className="whitespace-nowrap px-6">
            {text}
          </span>
        ))}
        {[0, 1, 2, 3].map((idx) => (
          <span
            key={`b-${idx}`}
            dir="auto"
            aria-hidden="true"
            className="whitespace-nowrap px-6"
          >
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
