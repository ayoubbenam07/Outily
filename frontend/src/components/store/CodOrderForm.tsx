"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Home, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { storeApi } from "@/lib/api/store.api";
import { getApiErrorMessage } from "@/lib/api/client";
import {
  codOrderSchema,
  type CodOrderFormValues,
} from "@/lib/validators/codOrder.schema";
import { getStoredUtm, trackInitiateCheckout } from "@/lib/metaPixel";
import { useTranslation } from "@/lib/i18n/useTranslation";
import { cn, formatDzd } from "@/lib/utils";
import type { Product, ProductBundle, WilayaRate } from "@/types/api.types";

interface CodOrderFormProps {
  product: Product;
  selectedBundle: ProductBundle | null;
  wilayas: WilayaRate[];
  formId?: string;
}

export function CodOrderForm({
  product,
  selectedBundle,
  wilayas,
  formId = "cod-order-form",
}: CodOrderFormProps) {
  const router = useRouter();
  const { lang, t } = useTranslation();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CodOrderFormValues>({
    resolver: zodResolver(codOrderSchema),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      wilayaCode: 16,
      commune: "",
      address: "",
      deliveryType: "STOP_DESK",
    },
  });

  const watchedWilaya = Number(watch("wilayaCode"));
  const watchedDelivery = watch("deliveryType");

  const activeWilaya = React.useMemo(
    () => wilayas.find((w) => w.code === watchedWilaya) ?? null,
    [wilayas, watchedWilaya]
  );

  const communes = React.useMemo(() => {
    if (activeWilaya && Array.isArray(activeWilaya.communesJson)) {
      return activeWilaya.communesJson;
    }
    return [];
  }, [activeWilaya]);

  const subtotalDzd = selectedBundle ? selectedBundle.priceDzd : product.priceDzd;

  const isFreeShipping = Boolean(
    selectedBundle &&
      ((watchedDelivery === "STOP_DESK" && selectedBundle.freeStopDesk) ||
        (watchedDelivery === "HOME" && selectedBundle.freeHome))
  );

  const rawShippingDzd = activeWilaya
    ? watchedDelivery === "STOP_DESK"
      ? activeWilaya.stopDeskPriceDzd
      : activeWilaya.homePriceDzd
    : 400;

  const shippingDzd = isFreeShipping ? 0 : rawShippingDzd;
  const totalDzd = subtotalDzd + shippingDzd;

  const onSubmit = async (values: CodOrderFormValues) => {
    setServerError(null);
    trackInitiateCheckout({
      contentIds: [product.id],
      valueDzd: totalDzd,
    });

    try {
      const utm = getStoredUtm();
      const created = await storeApi.createOrder({
        customerName: values.customerName,
        customerPhone: values.customerPhone,
        wilayaCode: values.wilayaCode,
        commune: values.commune,
        address: values.address || undefined,
        deliveryType: values.deliveryType,
        items: [
          {
            productId: product.id,
            bundleId: selectedBundle?.id ?? null,
            quantity: 1,
          },
        ],
        utmSource: utm.utmSource ?? null,
        utmMedium: utm.utmMedium ?? null,
        utmCampaign: utm.utmCampaign ?? null,
        utmContent: utm.utmContent ?? null,
      });

      try {
        sessionStorage.setItem(
          `outily_order_${created.reference}`,
          JSON.stringify({
            ...created,
            productId: product.id,
            productTitle: product.titleFr,
            customerName: values.customerName,
            customerPhone: values.customerPhone,
            wilayaNameFr: activeWilaya?.nameFr ?? `Wilaya ${values.wilayaCode}`,
          })
        );
      } catch {
        // Ignore sessionStorage error
      }

      router.push(`/merci?ref=${encodeURIComponent(created.reference)}`);
    } catch (err) {
      setServerError(
        getApiErrorMessage(err, "Impossible d'enregistrer la commande.")
      );
    }
  };

  return (
    <form
      id={formId}
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4"
      noValidate
    >
      {/* Name & Phone */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
            {t.cod.fullName}
          </label>
          <Input
            {...register("customerName")}
            placeholder={t.cod.fullNamePlaceholder}
            error={Boolean(errors.customerName)}
          />
          {errors.customerName && (
            <p className="mt-1 text-[11px] text-[#EF4444]">
              {errors.customerName.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
            {t.cod.phone}
          </label>
          <Input
            {...register("customerPhone")}
            type="tel"
            dir="ltr"
            placeholder={t.cod.phonePlaceholder}
            error={Boolean(errors.customerPhone)}
          />
          {errors.customerPhone && (
            <p className="mt-1 text-[11px] text-[#EF4444]">
              {errors.customerPhone.message}
            </p>
          )}
        </div>
      </div>

      {/* Wilaya & Commune */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
            {t.cod.wilaya}
          </label>
          <Select
            {...register("wilayaCode", { valueAsNumber: true })}
            error={Boolean(errors.wilayaCode)}
          >
            {wilayas.length === 0 && <option value={16}>16 - Alger</option>}
            {wilayas.map((w) => (
              <option key={w.code} value={w.code}>
                {String(w.code).padStart(2, "0")} -{" "}
                {lang === "ar" ? w.nameAr : w.nameFr}
              </option>
            ))}
          </Select>
          {errors.wilayaCode && (
            <p className="mt-1 text-[11px] text-[#EF4444]">
              {errors.wilayaCode.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
            {t.cod.commune}
          </label>
          {communes.length > 0 ? (
            <Select {...register("commune")} error={Boolean(errors.commune)}>
              <option value="">{t.cod.communePlaceholder}</option>
              {communes.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          ) : (
            <Input
              {...register("commune")}
              placeholder={t.cod.communePlaceholder}
              error={Boolean(errors.commune)}
            />
          )}
          {errors.commune && (
            <p className="mt-1 text-[11px] text-[#EF4444]">
              {errors.commune.message}
            </p>
          )}
        </div>
      </div>

      {/* Delivery Type Toggle */}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
          {t.cod.deliveryType}
        </label>
        <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setValue("deliveryType", "STOP_DESK")}
            className={cn(
              "flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-2 text-start transition-colors sm:px-3.5 sm:py-2.5",
              watchedDelivery === "STOP_DESK"
                ? "border-[1.5px] border-[#111111] bg-[#F9FAFB]"
                : "border-[#E4E4E7] bg-white hover:border-[#A1A1AA]"
            )}
          >
            <span className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-[#111111] sm:gap-2">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-[#52525B] sm:h-4 sm:w-4" strokeWidth={1.5} />
              <span className="truncate">{t.cod.stopDesk}</span>
            </span>
            <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-[#111111] tabular-nums">
              {selectedBundle?.freeStopDesk
                ? t.cod.free
                : formatDzd(activeWilaya?.stopDeskPriceDzd ?? 400)}
            </span>
          </button>

          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setValue("deliveryType", "HOME")}
            className={cn(
              "flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-2 text-start transition-colors sm:px-3.5 sm:py-2.5",
              watchedDelivery === "HOME"
                ? "border-[1.5px] border-[#111111] bg-[#F9FAFB]"
                : "border-[#E4E4E7] bg-white hover:border-[#A1A1AA]"
            )}
          >
            <span className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-[#111111] sm:gap-2">
              <Home className="h-3.5 w-3.5 shrink-0 text-[#52525B] sm:h-4 sm:w-4" strokeWidth={1.5} />
              <span className="truncate">{t.cod.home}</span>
            </span>
            <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-[#111111] tabular-nums">
              {selectedBundle?.freeHome
                ? t.cod.free
                : formatDzd(activeWilaya?.homePriceDzd ?? 600)}
            </span>
          </button>
        </div>
      </div>

      {/* Address (shown prominently when HOME, optional for STOP_DESK) */}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
          {t.cod.address}
        </label>
        <Input
          {...register("address")}
          placeholder={t.cod.addressPlaceholder}
          error={Boolean(errors.address)}
        />
        {errors.address && (
          <p className="mt-1 text-[11px] text-[#EF4444]">
            {errors.address.message}
          </p>
        )}
      </div>

      {/* Live Summary Box */}
      <div className="rounded-xl border border-[#E4E4E7] bg-[#F9FAFB] p-4 space-y-2 text-xs">
        <div className="flex items-center justify-between text-[#52525B]">
          <span>{t.cod.subtotal}</span>
          <span className="font-medium text-[#111111] tabular-nums">
            {formatDzd(subtotalDzd)}
          </span>
        </div>
        <div className="flex items-center justify-between text-[#52525B]">
          <span>
            {t.cod.shipping}{" "}
            {activeWilaya?.deliveryDays ? `(${activeWilaya.deliveryDays})` : ""}
          </span>
          <span className="font-medium text-[#111111] tabular-nums">
            {shippingDzd === 0 ? t.cod.free : formatDzd(shippingDzd)}
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-[#E4E4E7] pt-2 text-sm font-bold text-[#111111]">
          <span>{t.cod.total}</span>
          <span className="tabular-nums">{formatDzd(totalDzd)}</span>
        </div>
      </div>

      {serverError && (
        <p className="rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/5 px-3 py-2 text-xs text-[#EF4444]">
          {serverError}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        loading={isSubmitting}
        className="w-full text-sm font-semibold sm:text-[15px]"
      >
        {isSubmitting
          ? t.cod.submitting
          : `${t.cod.submit} — ${formatDzd(totalDzd)}`}
      </Button>

      <div className="flex items-center justify-center gap-2 text-[11px] text-[#52525B]">
        <ShieldCheck className="h-3.5 w-3.5 text-[#111111]" strokeWidth={1.5} />
        <span>Paiement cash à la livraison · Vérification autorisée</span>
      </div>
    </form>
  );
}
