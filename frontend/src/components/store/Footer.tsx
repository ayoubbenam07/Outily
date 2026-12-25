"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { useTranslation } from "@/lib/i18n/useTranslation";

export function Footer() {
  const { t } = useTranslation();
  const [contact, setContact] = React.useState("");
  const [subscribed, setSubscribed] = React.useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim()) return;
    setSubscribed(true);
    setContact("");
  };

  return (
    <footer className="bg-[#0B0B0C] text-white">
      <div className="mx-auto max-w-7xl px-6 py-16 md:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Col 1: Boutique */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]">
              {t.footer.shop}
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E4E4E7]">
              <li>
                <Link href="/" className="hover:text-white">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link href="/catalogue" className="hover:text-white">
                  {t.nav.catalog}
                </Link>
              </li>
              <li>
                <Link href="/packs" className="hover:text-white">
                  {t.nav.packs}
                </Link>
              </li>
              <li>
                <Link href="/suivi" className="hover:text-white">
                  {t.merci.trackOrder}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2: Mission */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]">
              {t.footer.mission}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">
              {t.footer.missionText}
            </p>
            <div className="mt-4 flex flex-col space-y-2 text-xs text-[#E4E4E7]">
              <Link href="/a-propos" className="hover:underline">
                {t.footer.about}
              </Link>
              <Link href="/livraison-retours" className="hover:underline">
                {t.footer.shippingReturns}
              </Link>
            </div>
          </div>

          {/* Col 3: Newsletter / WhatsApp */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]">
              {t.footer.newsletter}
            </p>
            <form onSubmit={handleSubscribe} className="mt-4">
              <div className="flex items-center rounded-full border border-white/20 bg-white/5 px-4 py-2 focus-within:border-white">
                <input
                  type="text"
                  suppressHydrationWarning
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder={t.footer.newsletterPlaceholder}
                  className="w-full bg-transparent text-xs text-white placeholder:text-[#A1A1AA] focus:outline-none"
                />
                <button
                  type="submit"
                  suppressHydrationWarning
                  aria-label="Envoyer"
                  className="ms-2 text-white/80 hover:text-white"
                >
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" strokeWidth={1.5} />
                </button>
              </div>
              {subscribed && (
                <p className="mt-2 text-xs text-[#10B981]">
                  {t.footer.newsletterSuccess}
                </p>
              )}
            </form>
          </div>

          {/* Col 4: Support */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]">
              {t.footer.support}
            </p>
            <div className="mt-4 space-y-2 text-sm text-[#A1A1AA]">
              <p>{t.footer.hours}</p>
              <p dir="ltr" className="inline-block font-medium text-white tabular-nums">
                0555 00 24 58
              </p>
              <p>{t.footer.location}</p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
          <Logo href="/" inverted />
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#A1A1AA]">
            <span>{t.footer.currency}</span>
            <span>·</span>
            <span>{t.footer.copyright}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
