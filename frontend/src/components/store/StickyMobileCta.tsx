"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { formatDzd } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n/useTranslation";

interface StickyMobileCtaProps {
  targetId?: string;
  priceDzd: number;
}

export function StickyMobileCta({
  targetId = "cod-order-form",
  priceDzd,
}: StickyMobileCtaProps) {
  const { t } = useTranslation();
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => {
      const el = document.getElementById(targetId);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setVisible(rect.bottom < 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [targetId]);

  const scrollToForm = () => {
    const el = document.getElementById(targetId);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E4E4E7] bg-white/95 p-3 backdrop-blur-sm md:hidden"
        >
          <button
            type="button"
            onClick={scrollToForm}
            className="flex h-11 w-full items-center justify-center rounded-lg bg-[#111111] text-sm font-semibold text-white tabular-nums"
          >
            {t.cod.submit} — {formatDzd(priceDzd)}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
