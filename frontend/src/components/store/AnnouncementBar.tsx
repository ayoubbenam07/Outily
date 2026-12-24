"use client";

import { useTranslation } from "@/lib/i18n/useTranslation";

export function AnnouncementBar({ customText }: { customText?: string }) {
  const { t } = useTranslation();

  return (
    <div className="flex h-9 w-full items-center justify-center bg-[#111111] px-4 text-center text-[11px] font-medium uppercase tracking-[0.08em] text-white">
      <span className="truncate">{customText || t.announcement}</span>
    </div>
  );
}
