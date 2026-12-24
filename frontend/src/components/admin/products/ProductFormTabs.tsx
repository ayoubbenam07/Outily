"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight, GripVertical, Plus, Trash2, Upload } from "lucide-react";
import { Tabs } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { productsApi } from "@/lib/api/products.api";
import { getApiErrorMessage } from "@/lib/api/client";
import {
  productFormSchema,
  type ProductFormValues,
} from "@/lib/validators/admin.schemas";
import { useAuthStore } from "@/stores/useAuthStore";
import type {
  Product,
  ProductFaq,
  ProductImage,
  ProductSpec,
} from "@/types/api.types";

const UNLIMITED_STOCK_VALUE = 999999;

const USE_CASE_OPTIONS = [
  { value: "randonnee", label: "Randonnée & Bivouac" },
  { value: "auto", label: "Urgence Auto" },
  { value: "maison", label: "Maison & Coupures" },
];

interface BundleDraft {
  labelFr: string;
  labelAr?: string;
  quantity: number;
  priceDzd: number;
  freeStopDesk: boolean;
  freeHome: boolean;
  isPopular: boolean;
  sortOrder: number;
}

interface ColorDraft {
  name: string;
  hex: string;
}

interface ProductFormTabsProps {
  initialProduct?: Product;
}

export function ProductFormTabs({ initialProduct }: ProductFormTabsProps) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === "ADMIN";
  const [tab, setTab] = React.useState("general");
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  // Images
  const [images, setImages] = React.useState<ProductImage[]>(() =>
    Array.isArray(initialProduct?.imagesJson)
      ? [...initialProduct.imagesJson].sort(
          (a, b) => (a.order ?? 0) - (b.order ?? 0)
        )
      : []
  );
  const [draggedImgIdx, setDraggedImgIdx] = React.useState<number | null>(null);
  const [dragOverImgIdx, setDragOverImgIdx] = React.useState<number | null>(null);
  const [newImgUrl, setNewImgUrl] = React.useState("");
  const [newImgDark, setNewImgDark] = React.useState(false);
  const [uploadingImg, setUploadingImg] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Unlimited Stock
  const [unlimitedStock, setUnlimitedStock] = React.useState(
    (initialProduct?.stock ?? 0) >= 999000
  );

  // Color Variants (stored in specsJson with type: "color")
  const initialSpecsAll = Array.isArray(initialProduct?.specsJson)
    ? initialProduct.specsJson
    : [];
  const [colors, setColors] = React.useState<ColorDraft[]>(() =>
    initialSpecsAll
      .filter((s) => s.type === "color")
      .map((s) => ({ name: s.value || s.label, hex: s.hex || "#111111" }))
  );
  const [newColorName, setNewColorName] = React.useState("");
  const [newColorHex, setNewColorHex] = React.useState("#111111");

  // Tech Specs (stored in specsJson without type: "color")
  const [specs, setSpecs] = React.useState<ProductSpec[]>(() =>
    initialSpecsAll.filter((s) => s.type !== "color")
  );

  // Bundles
  const [bundles, setBundles] = React.useState<BundleDraft[]>(() =>
    (initialProduct?.bundles ?? []).map((b, idx) => ({
      labelFr: b.labelFr,
      labelAr: b.labelAr ?? "",
      quantity: b.quantity,
      priceDzd: b.priceDzd,
      freeStopDesk: b.freeStopDesk,
      freeHome: b.freeHome,
      isPopular: b.isPopular,
      sortOrder: b.sortOrder ?? idx,
    }))
  );

  // Box contents & FAQs
  const [boxContentsText, setBoxContentsText] = React.useState(
    Array.isArray(initialProduct?.boxContentsJson)
      ? initialProduct.boxContentsJson.join("\n")
      : ""
  );
  const [faqs, setFaqs] = React.useState<ProductFaq[]>(
    Array.isArray(initialProduct?.faqJson) ? initialProduct.faqJson : []
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      titleFr: initialProduct?.titleFr ?? "",
      titleAr: initialProduct?.titleAr ?? "",
      slug: initialProduct?.slug ?? "",
      sku: initialProduct?.sku ?? "",
      category: initialProduct?.category ?? "eclairage",
      useCases: initialProduct?.useCases ?? [],
      descriptionFr: initialProduct?.descriptionFr ?? "",
      descriptionAr: initialProduct?.descriptionAr ?? "",
      priceDzd: initialProduct?.priceDzd ?? 2900,
      compareAtDzd: initialProduct?.compareAtDzd ?? null,
      costDzd: initialProduct?.costDzd ?? 1200,
      packagingCostDzd: initialProduct?.packagingCostDzd ?? 50,
      stock: initialProduct?.stock ?? 50,
      lowStockThreshold: initialProduct?.lowStockThreshold ?? 10,
      status: initialProduct?.status ?? "ACTIVE",
      adFocusMode: initialProduct?.adFocusMode ?? true,
    },
  });

  const adFocusMode = watch("adFocusMode");
  const selectedUseCases = watch("useCases") ?? [];
  const titleFrWatch = watch("titleFr");
  const slugWatch = watch("slug");

  const generateSlug = () => {
    const slugified = (titleFrWatch || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (slugified) setValue("slug", slugified);
  };

  const toggleUseCase = (uc: string) => {
    const exists = selectedUseCases.includes(uc);
    setValue(
      "useCases",
      exists
        ? selectedUseCases.filter((item) => item !== uc)
        : [...selectedUseCases, uc]
    );
  };

  const handleDelete = async () => {
    if (!initialProduct || !isAdmin) return;
    if (
      !window.confirm(
        `Supprimer définitivement (ou archiver) "${initialProduct.titleFr}" ?`
      )
    ) {
      return;
    }
    setDeleting(true);
    setServerError(null);
    try {
      await productsApi.remove(initialProduct.id);
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setServerError(getApiErrorMessage(err, "Impossible de supprimer le produit."));
      setDeleting(false);
    }
  };

  const onSubmit = async (values: ProductFormValues) => {
    if (!isAdmin) return;
    setServerError(null);

    const combinedSpecs: ProductSpec[] = [
      ...specs.filter((s) => s.label.trim() && s.value.trim()),
      ...colors
        .filter((c) => c.name.trim())
        .map((c) => ({
          type: "color" as const,
          label: "Couleur",
          value: c.name.trim(),
          hex: c.hex,
        })),
    ];

    const payload = {
      ...values,
      stock: unlimitedStock ? UNLIMITED_STOCK_VALUE : values.stock,
      imagesJson: images.map((img, idx) => ({ ...img, order: idx })),
      specsJson: combinedSpecs,
      boxContentsJson: boxContentsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      faqJson: faqs.filter((f) => f.qFr.trim() && f.aFr.trim()),
      bundles: bundles
        .filter((b) => b.labelFr.trim())
        .map((b, idx) => ({
          ...b,
          sortOrder: idx,
        })),
    };

    try {
      if (initialProduct) {
        await productsApi.update(initialProduct.id, payload);
      } else {
        await productsApi.create(payload);
      }
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setServerError(getApiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { value: "general", label: "Général, Couleurs & Images" },
            { value: "pricing", label: "Prix & Packs" },
            ...(isAdmin ? [{ value: "stock", label: "Stock & COGS" }] : []),
            { value: "landing", label: "Page Pub, Specs & FAQ" },
          ]}
        />
        {isAdmin && (
          <div className="flex items-center gap-2">
            {initialProduct && (
              <Button
                type="button"
                variant="danger-outline"
                loading={deleting}
                onClick={handleDelete}
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                <span>Supprimer</span>
              </Button>
            )}
            <Button type="submit" loading={isSubmitting}>
              {initialProduct ? "Enregistrer" : "Créer le produit"}
            </Button>
          </div>
        )}
      </div>

      {Object.keys(errors).length > 0 && (
        <div className="rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/5 px-4 py-2.5 text-xs text-[#EF4444]">
          Vérifiez les champs requis dans l&apos;onglet Général / Prix (
          {Object.values(errors)
            .map((e) => e?.message)
            .filter(Boolean)
            .join(", ")}
          ).
        </div>
      )}

      {serverError && (
        <p className="rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/5 px-4 py-2.5 text-xs text-[#EF4444]">
          {serverError}
        </p>
      )}

      {/* TAB 1: GENERAL, COLORS & IMAGES */}
      {tab === "general" && (
        <Card className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
                Titre (FR) *
              </label>
              <Input
                {...register("titleFr")}
                disabled={!isAdmin}
                placeholder="Lampe Frontale LED Zoom Pro"
                error={Boolean(errors.titleFr)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
                Titre (AR)
              </label>
              <Input {...register("titleAr")} dir="rtl" disabled={!isAdmin} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
                Slug URL *
              </label>
              <div className="flex gap-2">
                <Input
                  {...register("slug")}
                  disabled={!isAdmin}
                  placeholder="lampe-zoom-telescopique"
                  error={Boolean(errors.slug)}
                />
                {isAdmin && !slugWatch && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={generateSlug}
                  >
                    Auto
                  </Button>
                )}
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
                SKU *
              </label>
              <Input
                {...register("sku")}
                disabled={!isAdmin}
                placeholder="OUT-LMP-01"
                error={Boolean(errors.sku)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
                Catégorie
              </label>
              <Select {...register("category")} disabled={!isAdmin}>
                <option value="eclairage">Éclairage</option>
                <option value="camping">Camping</option>
                <option value="outils">Outils &amp; Auto</option>
                <option value="packs">Packs</option>
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
                Statut
              </label>
              <Select {...register("status")} disabled={!isAdmin}>
                <option value="ACTIVE">Actif (visible boutique)</option>
                <option value="DRAFT">Brouillon</option>
                <option value="OUT_OF_STOCK">Rupture</option>
                <option value="ARCHIVED">Archivé</option>
              </Select>
            </div>
          </div>

          {/* Use Cases */}
          <div>
            <label className="mb-2 block text-xs font-medium text-[#52525B]">
              Usages (filtres catalogue)
            </label>
            <div className="flex flex-wrap gap-2">
              {USE_CASE_OPTIONS.map((uc) => {
                const active = selectedUseCases.includes(uc.value);
                return (
                  <button
                    key={uc.value}
                    type="button"
                    disabled={!isAdmin}
                    onClick={() => toggleUseCase(uc.value)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "border-[#111111] bg-[#111111] text-white"
                        : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#111111]"
                    }`}
                  >
                    {uc.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
                Description (FR)
              </label>
              <Textarea {...register("descriptionFr")} disabled={!isAdmin} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
                Description (AR)
              </label>
              <Textarea
                {...register("descriptionAr")}
                dir="rtl"
                disabled={!isAdmin}
              />
            </div>
          </div>

          {/* Color Variants Builder */}
          <div className="space-y-3 border-t border-[#E4E4E7] pt-4">
            <div>
              <p className="text-xs font-semibold text-[#111111]">
                Variantes / Couleurs disponibles
              </p>
              <p className="text-[11px] text-[#52525B]">
                Ajoutez les couleurs proposées sur la page produit (ex: Noir,
                Argent, Kaki).
              </p>
            </div>

            {isAdmin && (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="color"
                  value={newColorHex}
                  onChange={(e) => setNewColorHex(e.target.value)}
                  className="h-9 w-10 cursor-pointer rounded-lg border border-[#E4E4E7] bg-white p-1"
                />
                <Input
                  value={newColorName}
                  onChange={(e) => setNewColorName(e.target.value)}
                  placeholder="Nom de la couleur (ex: Noir Mat)"
                  className="w-56"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    if (!newColorName.trim()) return;
                    setColors((prev) => [
                      ...prev,
                      { name: newColorName.trim(), hex: newColorHex },
                    ]);
                    setNewColorName("");
                  }}
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Ajouter couleur</span>
                </Button>
              </div>
            )}

            {colors.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {colors.map((c, idx) => (
                  <span
                    key={`${c.name}-${idx}`}
                    className="inline-flex items-center gap-2 rounded-full border border-[#E4E4E7] bg-[#F9FAFB] px-3 py-1 text-xs font-medium text-[#111111]"
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/15"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span>{c.name}</span>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() =>
                          setColors((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-[#A1A1AA] hover:text-[#EF4444]"
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Images Manager */}
          <div className="space-y-3 border-t border-[#E4E4E7] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#111111]">
                Images studio &amp; Démo Nuit
              </p>
              {isAdmin && images.length > 1 && (
                <span className="text-[11px] text-[#71717A]">
                  Glisser-déposer ou flèches pour réorganiser (1ère = principale)
                </span>
              )}
            </div>
            {isAdmin && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadError(null);
                      setUploadingImg(true);
                      try {
                        const uploaded = await productsApi.uploadImage(file);
                        setImages((prev) => [
                          ...prev,
                          {
                            url: uploaded.url,
                            isDarkDemo: newImgDark,
                            order: prev.length,
                          },
                        ]);
                        setNewImgDark(false);
                      } catch (err) {
                        setUploadError(
                          getApiErrorMessage(err, "Échec de l'upload de l'image.")
                        );
                      } finally {
                        setUploadingImg(false);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    loading={uploadingImg}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Uploader un fichier</span>
                  </Button>
                  <span className="text-[11px] text-[#A1A1AA]">ou URL :</span>
                  <Input
                    value={newImgUrl}
                    onChange={(e) => setNewImgUrl(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 min-w-[180px]"
                  />
                  <label className="flex items-center gap-2 text-xs text-[#52525B]">
                    <input
                      type="checkbox"
                      checked={newImgDark}
                      onChange={(e) => setNewImgDark(e.target.checked)}
                    />
                    Démo Nuit
                  </label>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      if (!newImgUrl.trim()) return;
                      setImages((prev) => [
                        ...prev,
                        {
                          url: newImgUrl.trim(),
                          isDarkDemo: newImgDark,
                          order: prev.length,
                        },
                      ]);
                      setNewImgUrl("");
                      setNewImgDark(false);
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Ajouter URL</span>
                  </Button>
                </div>
                {uploadError && (
                  <p className="text-xs text-[#EF4444]">{uploadError}</p>
                )}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {images.map((img, idx) => {
                const isDragging = draggedImgIdx === idx;
                const isDragOver =
                  dragOverImgIdx === idx && draggedImgIdx !== idx;
                const moveImage = (from: number, to: number) => {
                  setImages((prev) => {
                    if (
                      from < 0 ||
                      to < 0 ||
                      from >= prev.length ||
                      to >= prev.length ||
                      from === to
                    ) {
                      return prev;
                    }
                    const next = [...prev];
                    const [moved] = next.splice(from, 1);
                    next.splice(to, 0, moved);
                    return next.map((item, i) => ({ ...item, order: i }));
                  });
                };

                return (
                  <div
                    key={`${img.url}-${idx}`}
                    draggable={isAdmin}
                    onDragStart={(e) => {
                      if (!isAdmin) return;
                      setDraggedImgIdx(idx);
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", String(idx));
                    }}
                    onDragOver={(e) => {
                      if (!isAdmin || draggedImgIdx === null) return;
                      e.preventDefault();
                      e.dataTransfer.dropEffect = "move";
                      if (dragOverImgIdx !== idx) setDragOverImgIdx(idx);
                    }}
                    onDragLeave={() => {
                      if (dragOverImgIdx === idx) setDragOverImgIdx(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (!isAdmin || draggedImgIdx === null) return;
                      moveImage(draggedImgIdx, idx);
                      setDraggedImgIdx(null);
                      setDragOverImgIdx(null);
                    }}
                    onDragEnd={() => {
                      setDraggedImgIdx(null);
                      setDragOverImgIdx(null);
                    }}
                    className={`relative overflow-hidden rounded-lg border bg-[#F4F4F5] p-2 transition-all ${
                      isAdmin ? "cursor-grab active:cursor-grabbing" : ""
                    } ${
                      isDragOver
                        ? "border-[#111111] ring-2 ring-[#111111]/20"
                        : "border-[#E4E4E7]"
                    } ${isDragging ? "opacity-45 scale-[0.98]" : ""}`}
                  >
                    <div className="relative">
                      <img
                        src={img.url}
                        alt=""
                        draggable={false}
                        className="aspect-square w-full rounded object-cover select-none"
                      />
                      <span className="pointer-events-none absolute left-1.5 top-1.5 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-medium text-white">
                        {idx === 0 ? "#1 · Principale" : `#${idx + 1}`}
                      </span>
                      {isAdmin && images.length > 1 && (
                        <span className="pointer-events-none absolute right-1.5 top-1.5 rounded bg-black/50 p-0.5 text-white">
                          <GripVertical className="h-3 w-3" strokeWidth={1.75} />
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#52525B]">
                      <span>{img.isDarkDemo ? "Démo Nuit" : "Studio"}</span>
                      {isAdmin && (
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            title="Déplacer à gauche"
                            onClick={() => moveImage(idx, idx - 1)}
                            className="rounded p-0.5 text-[#52525B] hover:bg-[#E4E4E7] hover:text-[#111111] disabled:opacity-30 disabled:hover:bg-transparent"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === images.length - 1}
                            title="Déplacer à droite"
                            onClick={() => moveImage(idx, idx + 1)}
                            className="rounded p-0.5 text-[#52525B] hover:bg-[#E4E4E7] hover:text-[#111111] disabled:opacity-30 disabled:hover:bg-transparent"
                          >
                            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            title="Supprimer"
                            onClick={() =>
                              setImages((prev) =>
                                prev
                                  .filter((_, i) => i !== idx)
                                  .map((item, i) => ({ ...item, order: i }))
                              )
                            }
                            className="rounded p-0.5 text-[#EF4444] hover:bg-[#FEE2E2]"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      )}

      {/* TAB 2: PRICING & BUNDLES */}
      {tab === "pricing" && (
        <Card className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
                Prix de vente (DZD) *
              </label>
              <Input
                type="number"
                {...register("priceDzd", { valueAsNumber: true })}
                disabled={!isAdmin}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
                Prix barré (DZD, optionnel)
              </label>
              <Input
                type="number"
                {...register("compareAtDzd", {
                  setValueAs: (v) =>
                    v === "" || v === null || Number.isNaN(Number(v))
                      ? null
                      : Number(v),
                })}
                disabled={!isAdmin}
              />
            </div>
          </div>

          {/* Bundles Builder */}
          <div className="space-y-3 border-t border-[#E4E4E7] pt-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#111111]">
                  Packs / Offres groupées (ex: Pack x2, Pack x3)
                </p>
                <p className="text-[11px] text-[#52525B]">
                  Apparaissent dans le sélecteur de la fiche produit et sur la
                  page /packs.
                </p>
              </div>
              {isAdmin && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setBundles((prev) => [
                      ...prev,
                      {
                        labelFr: `Pack x${prev.length + 2}`,
                        quantity: prev.length + 2,
                        priceDzd: 4900,
                        freeStopDesk: true,
                        freeHome: false,
                        isPopular: prev.length === 0,
                        sortOrder: prev.length,
                      },
                    ])
                  }
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Ajouter un pack</span>
                </Button>
              )}
            </div>

            {bundles.map((b, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-3 rounded-xl border border-[#E4E4E7] bg-[#F9FAFB] p-4 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-4">
                  <label className="mb-1 block text-[10px] font-medium text-[#52525B]">
                    Libellé FR
                  </label>
                  <Input
                    value={b.labelFr}
                    disabled={!isAdmin}
                    onChange={(e) =>
                      setBundles((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, labelFr: e.target.value } : item
                        )
                      )
                    }
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-[10px] font-medium text-[#52525B]">
                    Quantité
                  </label>
                  <Input
                    type="number"
                    value={b.quantity}
                    disabled={!isAdmin}
                    onChange={(e) =>
                      setBundles((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, quantity: Number(e.target.value) }
                            : item
                        )
                      )
                    }
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-[10px] font-medium text-[#52525B]">
                    Prix Pack (DA)
                  </label>
                  <Input
                    type="number"
                    value={b.priceDzd}
                    disabled={!isAdmin}
                    onChange={(e) =>
                      setBundles((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, priceDzd: Number(e.target.value) }
                            : item
                        )
                      )
                    }
                  />
                </div>
                <div className="md:col-span-3 flex flex-wrap gap-3 text-[11px] text-[#52525B]">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={b.freeStopDesk}
                      disabled={!isAdmin}
                      onChange={(e) =>
                        setBundles((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, freeStopDesk: e.target.checked }
                              : item
                          )
                        )
                      }
                    />
                    Stop Desk gratuit
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={b.isPopular}
                      disabled={!isAdmin}
                      onChange={(e) =>
                        setBundles((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, isPopular: e.target.checked }
                              : item
                          )
                        )
                      }
                    />
                    Populaire
                  </label>
                </div>
                {isAdmin && (
                  <div className="md:col-span-1 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setBundles((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-[#EF4444]"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* TAB 3: STOCK & COGS */}
      {tab === "stock" && isAdmin && (
        <Card className="space-y-5">
          <div className="flex items-center justify-between rounded-xl border border-[#E4E4E7] bg-[#F9FAFB] p-4">
            <div>
              <p className="text-sm font-semibold text-[#111111]">
                Stock illimité (∞)
              </p>
              <p className="text-xs text-[#52525B]">
                Activez cette option pour vendre sans limite de quantité.
              </p>
            </div>
            <Switch
              checked={unlimitedStock}
              onCheckedChange={(checked) => {
                setUnlimitedStock(checked);
                if (checked) {
                  setValue("stock", UNLIMITED_STOCK_VALUE);
                } else {
                  setValue("stock", 50);
                }
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {!unlimitedStock && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
                  Stock disponible
                </label>
                <Input
                  type="number"
                  {...register("stock", { valueAsNumber: true })}
                />
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
                Seuil alerte stock faible
              </label>
              <Input
                type="number"
                {...register("lowStockThreshold", { valueAsNumber: true })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
                Coût d&apos;achat unitaire (COGS DZD)
              </label>
              <Input
                type="number"
                {...register("costDzd", { valueAsNumber: true })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
                Coût emballage (DZD)
              </label>
              <Input
                type="number"
                {...register("packagingCostDzd", { valueAsNumber: true })}
              />
            </div>
          </div>
        </Card>
      )}

      {/* TAB 4: LANDING PAGE, SPECS & FAQ */}
      {tab === "landing" && (
        <Card className="space-y-6">
          <div className="flex items-center justify-between rounded-xl border border-[#E4E4E7] bg-[#F9FAFB] p-4">
            <div>
              <p className="text-sm font-semibold text-[#111111]">
                Mode Ad-Focus (?utm_source=fb)
              </p>
              <p className="text-xs text-[#52525B]">
                Masque les liens de navigation pour le trafic publicitaire froid.
              </p>
            </div>
            <Switch
              checked={adFocusMode}
              disabled={!isAdmin}
              onCheckedChange={(v) => setValue("adFocusMode", v)}
            />
          </div>

          {/* Specs Builder */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#111111]">
                Spécifications techniques (Bento Grid)
              </p>
              {isAdmin && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setSpecs((prev) => [...prev, { label: "", value: "" }])
                  }
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Ajouter spec</span>
                </Button>
              )}
            </div>
            {specs.map((spec, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <Input
                  value={spec.label}
                  disabled={!isAdmin}
                  placeholder="Ex: Portée"
                  onChange={(e) =>
                    setSpecs((prev) =>
                      prev.map((s, i) =>
                        i === idx ? { ...s, label: e.target.value } : s
                      )
                    )
                  }
                />
                <Input
                  value={spec.value}
                  disabled={!isAdmin}
                  placeholder="Ex: 300 mètres"
                  onChange={(e) =>
                    setSpecs((prev) =>
                      prev.map((s, i) =>
                        i === idx ? { ...s, value: e.target.value } : s
                      )
                    )
                  }
                />
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() =>
                      setSpecs((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="p-2 text-[#EF4444]"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Box Contents */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
              Contenu du coffret (1 élément par ligne)
            </label>
            <Textarea
              value={boxContentsText}
              onChange={(e) => setBoxContentsText(e.target.value)}
              disabled={!isAdmin}
              placeholder={"1x Lampe Zoom Télescopique\n1x Câble USB-C\n1x Dragonne"}
            />
          </div>

          {/* FAQ Builder */}
          <div className="space-y-3 border-t border-[#E4E4E7] pt-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#111111]">
                Questions fréquentes (FAQ)
              </p>
              {isAdmin && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setFaqs((prev) => [...prev, { qFr: "", aFr: "" }])
                  }
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Ajouter question</span>
                </Button>
              )}
            </div>
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-xl border border-[#E4E4E7] bg-[#F9FAFB] p-3"
              >
                <div className="flex items-center gap-2">
                  <Input
                    value={faq.qFr}
                    disabled={!isAdmin}
                    placeholder="Question (FR)"
                    onChange={(e) =>
                      setFaqs((prev) =>
                        prev.map((f, i) =>
                          i === idx ? { ...f, qFr: e.target.value } : f
                        )
                      )
                    }
                  />
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() =>
                        setFaqs((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="p-2 text-[#EF4444]"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  )}
                </div>
                <Textarea
                  value={faq.aFr}
                  disabled={!isAdmin}
                  placeholder="Réponse (FR)"
                  onChange={(e) =>
                    setFaqs((prev) =>
                      prev.map((f, i) =>
                        i === idx ? { ...f, aFr: e.target.value } : f
                      )
                    )
                  }
                />
              </div>
            ))}
          </div>
        </Card>
      )}
    </form>
  );
}
