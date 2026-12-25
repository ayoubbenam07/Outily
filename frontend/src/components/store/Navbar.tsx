"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { useTranslation } from "@/lib/i18n/useTranslation";
import { selectCartCount, useCartStore } from "@/stores/useCartStore";
import { cn } from "@/lib/utils";

interface NavbarProps {
  adFocusActive?: boolean;
}

export function Navbar({ adFocusActive = false }: NavbarProps) {
  const { lang, t, toggleLang } = useTranslation();
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const cartCount = selectCartCount(items);

  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/catalogue", label: t.nav.catalog },
    { href: "/packs", label: t.nav.packs },
    { href: "/suivi", label: t.nav.track },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    if (q) {
      router.push(`/catalogue?search=${encodeURIComponent(q)}`);
    } else {
      router.push("/catalogue");
    }
  };

  if (adFocusActive) {
    return (
      <header className="sticky top-0 z-40 border-b border-[#E4E4E7] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-[64px] sm:px-4 md:px-8">
          <Logo href="/" />
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleLang}
              className="shrink-0 whitespace-nowrap rounded-full border border-[#E4E4E7] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em] text-[#111111] transition-colors hover:bg-[#F4F4F5] sm:px-2.5 sm:py-1 sm:text-[11px]"
            >
              {lang === "fr" ? "FR | AR" : "AR | FR"}
            </button>
            <span className="inline-flex shrink-0 whitespace-nowrap items-center rounded-full border border-[#E4E4E7] bg-[#F9FAFB] px-2.5 py-1 text-[10px] font-medium text-[#111111] sm:px-3 sm:text-[11px]">
              {t.nav.adFocusPill}
            </span>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E4E7] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-[64px] sm:px-4 md:px-8">
        {/* Left: Mobile menu + Wordmark */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#111111] hover:bg-[#F4F4F5] sm:h-9 sm:w-9 lg:hidden"
            aria-label="Menu"
          >
            {mobileOpen ? (
              <X className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.5} />
            ) : (
              <Menu className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.5} />
            )}
          </button>
          <Logo href="/" />
        </div>

        {/* Center: Uppercase letter-spaced nav */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-7">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.08em] text-[#52525B] transition-colors hover:text-[#111111]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right: Search, FR|AR, Bag */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Rechercher"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#111111] transition-colors hover:bg-[#F4F4F5] sm:h-9 sm:w-9"
          >
            <Search className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            suppressHydrationWarning
            onClick={toggleLang}
            className="shrink-0 whitespace-nowrap rounded-full border border-[#E4E4E7] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em] text-[#111111] transition-colors hover:bg-[#F4F4F5] sm:px-2.5 sm:py-1 sm:text-[11px]"
          >
            {lang === "fr" ? "FR | AR" : "AR | FR"}
          </button>

          <button
            type="button"
            suppressHydrationWarning
            onClick={openDrawer}
            aria-label={`Panier, ${cartCount} articles`}
            className="relative inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[#111111] transition-colors hover:bg-[#F4F4F5] sm:h-9 sm:gap-1.5 sm:px-2.5"
          >
            <ShoppingBag className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={1.5} />
            <span aria-hidden="true" className="text-[11px] font-semibold tabular-nums sm:text-xs">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Inline Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E4E4E7] bg-[#F9FAFB] px-3 py-2.5 sm:px-4 md:px-8">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-2xl items-center gap-2"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-[#52525B] sm:h-4 sm:w-4" strokeWidth={1.5} />
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Lampe zoom, lanterne, compresseur..."
              className="min-w-0 flex-1 bg-transparent text-xs text-[#111111] placeholder:text-[#A1A1AA] focus:outline-none sm:text-sm"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-[#111111] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#27272A] sm:px-3.5 sm:text-xs"
            >
              Chercher
            </button>
          </form>
        </div>
      )}

      {/* Mobile Nav */}
      <div
        className={cn(
          "border-t border-[#E4E4E7] bg-white px-4 py-3 lg:hidden",
          mobileOpen ? "block" : "hidden"
        )}
      >
        <nav className="flex flex-col space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="py-1 text-[11px] font-medium uppercase tracking-[0.08em] text-[#111111]"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
