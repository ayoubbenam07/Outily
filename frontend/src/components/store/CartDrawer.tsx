"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  selectCartSubtotal,
  useCartStore,
} from "@/stores/useCartStore";
import { storeApi } from "@/lib/api/store.api";
import { getApiErrorMessage } from "@/lib/api/client";
import { queryKeys } from "@/lib/queryKeys";
import {
  codOrderSchema,
  type CodOrderFormValues,
} from "@/lib/validators/codOrder.schema";
import { getStoredUtm, trackInitiateCheckout } from "@/lib/metaPixel";
import { useTranslation } from "@/lib/i18n/useTranslation";
import { formatDzd } from "@/lib/utils";

export function CartDrawer() {
  const router = useRouter();
  const { lang, t } = useTranslation();
  const { items, isOpen, closeDrawer, updateQuantity, removeItem, clearCart } =
    useCartStore();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const { data: wilayas = [] } = useQuery({
    queryKey: queryKeys.store.wilayas(),
    queryFn: storeApi.getWilayas,
    enabled: isOpen,
    staleTime: 1000 * 60 * 60,
  });

  const {
    register,
    handleSubmit,
    watch,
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

  const activeWilaya = wilayas.find((w) => w.code === watchedWilaya) ?? null;
  const subtotalDzd = selectCartSubtotal(items);
  const hasFreeStopDesk = items.some((i) => i.freeStopDesk);
  const hasFreeHome = items.some((i) => i.freeHome);
  const isFree =
    (watchedDelivery === "STOP_DESK" && hasFreeStopDesk) ||
    (watchedDelivery === "HOME" && hasFreeHome);

  const shippingDzd = isFree
    ? 0
    : activeWilaya
      ? watchedDelivery === "STOP_DESK"
        ? activeWilaya.stopDeskPriceDzd
        : activeWilaya.homePriceDzd
      : 400;
  const totalDzd = subtotalDzd + shippingDzd;

  const onSubmit = async (values: CodOrderFormValues) => {
    if (items.length === 0) return;
    setServerError(null);
    trackInitiateCheckout({
      contentIds: items.map((i) => i.productId),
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
        items: items.map((i) => ({
          productId: i.productId,
          bundleId: i.bundleId ?? null,
          quantity: i.quantity,
        })),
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
            customerName: values.customerName,
            customerPhone: values.customerPhone,
            wilayaNameFr: activeWilaya?.nameFr ?? `Wilaya ${values.wilayaCode}`,
          })
        );
      } catch {
        // Ignore
      }

      clearCart();
      closeDrawer();
      router.push(`/merci?ref=${encodeURIComponent(created.reference)}`);
    } catch (err) {
      setServerError(getApiErrorMessage(err));
    }
  };

  return (
    <Sheet open={isOpen} onClose={closeDrawer} title={t.cart.title}>
      <div className="flex h-full flex-col justify-between p-6">
        {items.length === 0 ? (
          <div className="my-auto">
            <EmptyState
              icon={<ShoppingBag className="h-5 w-5" strokeWidth={1.5} />}
              title={t.cart.empty}
              description={t.cart.emptySub}
            />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Items */}
            <div className="divide-y divide-[#E4E4E7] rounded-xl border border-[#E4E4E7]">
              {items.map((item) => {
                const title =
                  lang === "ar" && item.titleAr ? item.titleAr : item.titleFr;
                return (
                  <div key={item.key} className="flex items-center gap-3 p-3">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#F4F4F5]">
                      {item.image && !item.image.includes("placeholder-flashlight") ? (
                        <img
                          src={item.image}
                          alt={title}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <ShoppingBag
                          className="h-5 w-5 text-[#A1A1AA]"
                          strokeWidth={1.5}
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#111111]">
                        {title}
                      </p>
                      {item.bundleLabelFr && (
                        <p className="text-[11px] text-[#52525B]">
                          {item.bundleLabelFr}
                        </p>
                      )}
                      <p className="mt-0.5 text-xs font-medium text-[#111111] tabular-nums">
                        {formatDzd(item.unitPriceDzd)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.key, item.quantity - 1)
                        }
                        className="flex h-7 w-7 items-center justify-center rounded border border-[#E4E4E7] hover:bg-[#F4F4F5]"
                      >
                        <Minus className="h-3 w-3" strokeWidth={1.5} />
                      </button>
                      <span className="w-6 text-center text-xs font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.key, item.quantity + 1)
                        }
                        className="flex h-7 w-7 items-center justify-center rounded border border-[#E4E4E7] hover:bg-[#F4F4F5]"
                      >
                        <Plus className="h-3 w-3" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={t.cart.remove}
                        className="ms-1 p-1 text-[#A1A1AA] hover:text-[#EF4444]"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Compact Embedded COD Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#52525B]">
                {t.cart.checkoutTitle}
              </p>

              <Input
                {...register("customerName")}
                placeholder={t.cod.fullNamePlaceholder}
                error={Boolean(errors.customerName)}
              />
              <Input
                {...register("customerPhone")}
                type="tel"
                dir="ltr"
                placeholder={t.cod.phonePlaceholder}
                error={Boolean(errors.customerPhone)}
              />

              <div className="grid grid-cols-2 gap-2.5">
                <Select {...register("wilayaCode", { valueAsNumber: true })}>
                  {wilayas.length === 0 && (
                    <option value={16}>16 - Alger</option>
                  )}
                  {wilayas.map((w) => (
                    <option key={w.code} value={w.code}>
                      {String(w.code).padStart(2, "0")} -{" "}
                      {lang === "ar" ? w.nameAr : w.nameFr}
                    </option>
                  ))}
                </Select>
                <Input
                  {...register("commune")}
                  placeholder={t.cod.communePlaceholder}
                  error={Boolean(errors.commune)}
                />
              </div>

              <Select {...register("deliveryType")}>
                <option value="STOP_DESK">{t.cod.stopDesk}</option>
                <option value="HOME">{t.cod.home}</option>
              </Select>

              {watchedDelivery === "HOME" && (
                <Input
                  {...register("address")}
                  placeholder={t.cod.addressPlaceholder}
                  error={Boolean(errors.address)}
                />
              )}

              <div className="rounded-lg border border-[#E4E4E7] bg-[#F9FAFB] p-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-[#52525B]">
                  <span>{t.cod.subtotal}</span>
                  <span className="tabular-nums">{formatDzd(subtotalDzd)}</span>
                </div>
                <div className="flex justify-between text-[#52525B]">
                  <span>{t.cod.shipping}</span>
                  <span className="tabular-nums">
                    {shippingDzd === 0 ? t.cod.free : formatDzd(shippingDzd)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E4E4E7] pt-1.5 text-sm font-bold text-[#111111]">
                  <span>{t.cod.total}</span>
                  <span className="tabular-nums">{formatDzd(totalDzd)}</span>
                </div>
              </div>

              {serverError && (
                <p className="text-xs text-[#EF4444]">{serverError}</p>
              )}

              <Button
                type="submit"
                size="lg"
                loading={isSubmitting}
                className="w-full"
              >
                {t.cod.submit} — {formatDzd(totalDzd)}
              </Button>
            </form>
          </div>
        )}
      </div>
    </Sheet>
  );
}
