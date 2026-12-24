"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Copy, Minus, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/shared/StatusPill";
import { Skeleton } from "@/components/ui/skeleton";
import { productsApi } from "@/lib/api/products.api";
import { queryKeys } from "@/lib/queryKeys";
import { useAuthStore } from "@/stores/useAuthStore";
import { formatDzd } from "@/lib/utils";

export default function AdminProductsPage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === "ADMIN";
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [showArchived, setShowArchived] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const { data: products = [], isLoading } = useQuery({
    queryKey: queryKeys.admin.products(),
    queryFn: productsApi.list,
  });

  const stockMutation = useMutation({
    mutationFn: ({ id, delta }: { id: string; delta: number }) =>
      productsApi.adjustStock(id, delta, "Ajustement rapide"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.products() });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => productsApi.remove(id),
    onSuccess: (res) => {
      setFeedback(
        res?.action === "ARCHIVED"
          ? "Produit archivé (lié à des commandes existantes) et masqué de la boutique."
          : "Produit supprimé définitivement."
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.products() });
    },
  });

  const archivedCount = products.filter((p) => p.status === "ARCHIVED").length;
  const visibleProducts = showArchived
    ? products
    : products.filter((p) => p.status !== "ARCHIVED");

  const copyAdLink = (slug: string, id: string) => {
    const url = `${window.location.origin}/produits/${slug}?utm_source=fb&utm_medium=cpc&utm_campaign=${slug}`;
    navigator.clipboard?.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-[-0.02em] text-[#111111]">
            Produits
          </h1>
          <p className="text-xs text-[#52525B]">
            Catalogue, niveaux de stock et liens publicitaires Meta/TikTok.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {archivedCount > 0 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowArchived((v) => !v)}
            >
              {showArchived
                ? "Masquer archivés"
                : `Afficher archivés (${archivedCount})`}
            </Button>
          )}
          {isAdmin && (
            <Link
              href="/admin/products/new"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#111111] px-3.5 text-xs font-medium text-white hover:bg-[#27272A]"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Nouveau produit</span>
            </Link>
          )}
        </div>
      </div>

      {feedback && (
        <div className="flex items-center justify-between rounded-lg border border-[#E4E4E7] bg-white px-4 py-2.5 text-xs text-[#111111]">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[#A1A1AA] hover:text-[#111111]"
          >
            ×
          </button>
        </div>
      )}

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E4E4E7] bg-[#F9FAFB] text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                <tr>
                  <th className="px-4 py-3">Produit</th>
                  <th className="px-4 py-3">Prix</th>
                  {isAdmin && <th className="px-4 py-3">COGS</th>}
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7]">
                {visibleProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/products/${p.id}`}
                        className="font-semibold text-[#111111] hover:underline"
                      >
                        {p.titleFr}
                      </Link>
                      <p className="text-[11px] text-[#A1A1AA]">{p.sku}</p>
                    </td>
                    <td className="px-4 py-3 font-medium tabular-nums">
                      {formatDzd(p.priceDzd)}
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-3 text-[#52525B] tabular-nums">
                        {formatDzd(p.costDzd ?? 0)}
                      </td>
                    )}
                    <td className="px-4 py-3">
                      {p.stock >= 999000 ? (
                        <span className="inline-flex items-center rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#111111]">
                          ∞ Illimité
                        </span>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() =>
                                stockMutation.mutate({ id: p.id, delta: -1 })
                              }
                              className="flex h-6 w-6 items-center justify-center rounded border border-[#E4E4E7] hover:bg-[#F4F4F5]"
                            >
                              <Minus className="h-3 w-3" strokeWidth={1.5} />
                            </button>
                          )}
                          <span className="w-8 text-center font-semibold tabular-nums">
                            {p.stock}
                          </span>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() =>
                                stockMutation.mutate({ id: p.id, delta: 1 })
                              }
                              className="flex h-6 w-6 items-center justify-center rounded border border-[#E4E4E7] hover:bg-[#F4F4F5]"
                            >
                              <Plus className="h-3 w-3" strokeWidth={1.5} />
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={p.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/admin/products/${p.id}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 text-xs font-medium text-[#111111] transition-colors hover:bg-[#F9FAFB]"
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                          <span>Modifier</span>
                        </Link>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => copyAdLink(p.slug, p.id)}
                        >
                          {copiedId === p.id ? (
                            <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                          ) : (
                            <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                          )}
                          <span>
                            {copiedId === p.id ? "Copié" : "Lien Pub"}
                          </span>
                        </Button>
                        {isAdmin && (
                          <Button
                            variant="danger-outline"
                            size="sm"
                            loading={deleteMutation.isPending}
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Supprimer "${p.titleFr}" ?`
                                )
                              ) {
                                deleteMutation.mutate(p.id);
                              }
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </Button>
                        )}
                      </div>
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
