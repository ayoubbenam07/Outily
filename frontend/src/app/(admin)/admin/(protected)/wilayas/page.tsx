"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { wilayasApi } from "@/lib/api/wilayas.api";
import { queryKeys } from "@/lib/queryKeys";
import { useAuthStore } from "@/stores/useAuthStore";
import type { WilayaRate } from "@/types/api.types";

export default function AdminWilayasPage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === "ADMIN";

  const [search, setSearch] = React.useState("");
  const [draft, setDraft] = React.useState<WilayaRate[]>([]);
  const [dirty, setDirty] = React.useState(false);

  const { data: wilayas = [], isLoading } = useQuery({
    queryKey: queryKeys.admin.wilayas(),
    queryFn: wilayasApi.listAll,
  });

  React.useEffect(() => {
    if (wilayas.length > 0) {
      setDraft(wilayas);
      setDirty(false);
    }
  }, [wilayas]);

  const saveMutation = useMutation({
    mutationFn: () =>
      wilayasApi.bulkUpdate(
        draft.map((w) => ({
          code: w.code,
          homePriceDzd: w.homePriceDzd,
          stopDeskPriceDzd: w.stopDeskPriceDzd,
          returnFeeDzd: w.returnFeeDzd,
          deliveryDays: w.deliveryDays,
          isActive: w.isActive,
        }))
      ),
    onSuccess: () => {
      setDirty(false);
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.wilayas() });
      queryClient.invalidateQueries({ queryKey: queryKeys.store.wilayas() });
    },
  });

  const updateRow = (
    code: number,
    patch: Partial<WilayaRate>
  ) => {
    setDraft((prev) =>
      prev.map((w) => (w.code === code ? { ...w, ...patch } : w))
    );
    setDirty(true);
  };

  const filtered = draft.filter(
    (w) =>
      w.nameFr.toLowerCase().includes(search.toLowerCase()) ||
      String(w.code).padStart(2, "0").includes(search)
  );

  return (
    <div className="space-y-5 pb-16">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-[-0.02em] text-[#111111]">
            Tarifs 58 Wilayas
          </h1>
          <p className="text-xs text-[#52525B]">
            Grille Stop Desk, Domicile, frais de retour et délais estimés.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-56">
            <Search
              className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1AA]"
              strokeWidth={1.5}
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrer wilaya..."
              className="ps-8 h-9 text-xs"
            />
          </div>
          {isAdmin && dirty && (
            <Button
              size="sm"
              loading={saveMutation.isPending}
              onClick={() => saveMutation.mutate()}
            >
              <Save className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Sauvegarder</span>
            </Button>
          )}
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-80 w-full" />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E4E4E7] bg-[#F9FAFB] text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                <tr>
                  <th className="px-4 py-3">Wilaya</th>
                  <th className="px-4 py-3">Stop Desk (DA)</th>
                  <th className="px-4 py-3">Domicile (DA)</th>
                  <th className="px-4 py-3">Retour (DA)</th>
                  <th className="px-4 py-3">Délai</th>
                  <th className="px-4 py-3 text-right">Actif</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7]">
                {filtered.map((w) => (
                  <tr key={w.code} className="hover:bg-[#F9FAFB]">
                    <td className="px-4 py-2.5 font-medium text-[#111111] whitespace-nowrap">
                      {String(w.code).padStart(2, "0")} - {w.nameFr}
                    </td>
                    <td className="px-4 py-2.5 w-32">
                      <Input
                        type="number"
                        disabled={!isAdmin}
                        value={w.stopDeskPriceDzd}
                        onChange={(e) =>
                          updateRow(w.code, {
                            stopDeskPriceDzd: Number(e.target.value),
                          })
                        }
                        className="h-8 text-xs tabular-nums"
                      />
                    </td>
                    <td className="px-4 py-2.5 w-32">
                      <Input
                        type="number"
                        disabled={!isAdmin}
                        value={w.homePriceDzd}
                        onChange={(e) =>
                          updateRow(w.code, {
                            homePriceDzd: Number(e.target.value),
                          })
                        }
                        className="h-8 text-xs tabular-nums"
                      />
                    </td>
                    <td className="px-4 py-2.5 w-28">
                      <Input
                        type="number"
                        disabled={!isAdmin}
                        value={w.returnFeeDzd}
                        onChange={(e) =>
                          updateRow(w.code, {
                            returnFeeDzd: Number(e.target.value),
                          })
                        }
                        className="h-8 text-xs tabular-nums"
                      />
                    </td>
                    <td className="px-4 py-2.5 w-32">
                      <Input
                        disabled={!isAdmin}
                        value={w.deliveryDays}
                        onChange={(e) =>
                          updateRow(w.code, { deliveryDays: e.target.value })
                        }
                        className="h-8 text-xs"
                      />
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <Switch
                        checked={w.isActive}
                        disabled={!isAdmin}
                        onCheckedChange={(val) =>
                          updateRow(w.code, { isActive: val })
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
