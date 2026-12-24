"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/stores/useAuthStore";

export type DateRangePreset = "today" | "7d" | "30d";

interface TopbarProps {
  datePreset?: DateRangePreset;
  onDatePresetChange?: (preset: DateRangePreset) => void;
}

export function Topbar({
  datePreset = "7d",
  onDatePresetChange,
}: TopbarProps) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [cmdOpen, setCmdOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setCmdOpen(false);
    if (q) {
      router.push(`/admin/orders?search=${encodeURIComponent(q)}`);
      setQuery("");
    }
  };

  return (
    <>
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#E4E4E7] bg-white px-4 md:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="flex h-9 w-56 items-center justify-between rounded-lg border border-[#E4E4E7] bg-[#F9FAFB] px-3 text-xs text-[#A1A1AA] transition-colors hover:border-[#111111] hover:text-[#111111] md:w-72"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Rechercher #OUT, tél...</span>
            </span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {onDatePresetChange && (
            <div className="hidden sm:inline-flex items-center rounded-lg border border-[#E4E4E7] bg-[#F9FAFB] p-0.5 text-xs">
              {(
                [
                  { id: "today", label: "Aujourd'hui" },
                  { id: "7d", label: "7j" },
                  { id: "30d", label: "30j" },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onDatePresetChange(p.id)}
                  className={
                    datePreset === p.id
                      ? "rounded-md bg-white px-2.5 py-1 font-medium text-[#111111] border border-[#E4E4E7]"
                      : "px-2.5 py-1 text-[#52525B] hover:text-[#111111]"
                  }
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}

          <Badge variant="neutral">{user?.role || "STAFF"}</Badge>
        </div>
      </header>

      <Dialog
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        title="Recherche rapide"
        subtitle="Trouvez une commande par référence (#OUT-XXXX) ou téléphone"
      >
        <form onSubmit={handleQuickSearch} className="space-y-4">
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex: OUT-1042 ou 0550123456"
          />
          <div className="flex justify-end gap-2">
            <button
              type="submit"
              className="rounded-lg bg-[#111111] px-4 py-2 text-xs font-medium text-white hover:bg-[#27272A]"
            >
              Rechercher dans Commandes
            </button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
