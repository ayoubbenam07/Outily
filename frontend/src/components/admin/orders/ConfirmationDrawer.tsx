"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Phone,
  PhoneMissed,
  Truck,
  XCircle,
} from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StatusPill } from "@/components/shared/StatusPill";
import { ordersApi } from "@/lib/api/orders.api";
import { storeApi } from "@/lib/api/store.api";
import { shippingApi, type SupportedCarrier } from "@/lib/api/shipping.api";
import { queryKeys } from "@/lib/queryKeys";
import { buildWhatsAppUrl, formatDateTimeFr, formatDzd } from "@/lib/utils";
import type { CancelReason, DeliveryType, Order, OrderStatus } from "@/types/api.types";

const CANCEL_REASONS: Array<{ value: CancelReason; label: string }> = [
  { value: "NO_ANSWER", label: "Ne répond pas" },
  { value: "TOO_EXPENSIVE", label: "Trop cher" },
  { value: "FAKE_NUMBER", label: "Faux numéro" },
  { value: "CHANGED_MIND", label: "A changé d'avis" },
  { value: "OUT_OF_ZONE", label: "Hors zone" },
  { value: "DUPLICATE", label: "Doublon" },
  { value: "OTHER", label: "Autre" },
];

interface ConfirmationDrawerProps {
  orderId: string | null;
  onClose: () => void;
}

export function ConfirmationDrawer({
  orderId,
  onClose,
}: ConfirmationDrawerProps) {
  const queryClient = useQueryClient();
  const [noteInput, setNoteInput] = React.useState("");
  const [showCancelBox, setShowCancelBox] = React.useState(false);
  const [cancelReason, setCancelReason] =
    React.useState<CancelReason>("NO_ANSWER");
  const [carrier, setCarrier] = React.useState<SupportedCarrier>("YALIDINE");

  const { data: order } = useQuery({
    queryKey: queryKeys.admin.order(orderId ?? ""),
    queryFn: () => ordersApi.getById(orderId!),
    enabled: Boolean(orderId),
  });

  const { data: wilayas = [] } = useQuery({
    queryKey: queryKeys.store.wilayas(),
    queryFn: storeApi.getWilayas,
    enabled: Boolean(orderId),
    staleTime: 1000 * 60 * 60,
  });

  const [editCommune, setEditCommune] = React.useState("");
  const [editWilaya, setEditWilaya] = React.useState<number>(16);
  const [editDelivery, setEditDelivery] =
    React.useState<DeliveryType>("STOP_DESK");

  React.useEffect(() => {
    if (order) {
      setEditCommune(order.commune);
      setEditWilaya(order.wilayaCode);
      setEditDelivery(order.deliveryType);
      setShowCancelBox(false);
    }
  }, [order]);

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.orderCounts() });
    if (orderId) {
      queryClient.invalidateQueries({
        queryKey: queryKeys.admin.order(orderId),
      });
    }
  };

  const statusMutation = useMutation({
    mutationFn: (payload: {
      status: OrderStatus;
      cancelReason?: CancelReason;
      callbackAt?: string;
      note?: string;
    }) => ordersApi.updateStatus(orderId!, payload),
    onSuccess: invalidateAll,
  });

  const updateMutation = useMutation({
    mutationFn: (payload: Partial<Order>) =>
      ordersApi.update(orderId!, {
        wilayaCode: payload.wilayaCode,
        commune: payload.commune,
        deliveryType: payload.deliveryType,
      }),
    onSuccess: invalidateAll,
  });

  const noteMutation = useMutation({
    mutationFn: (note: string) => ordersApi.addNote(orderId!, note),
    onSuccess: () => {
      setNoteInput("");
      invalidateAll();
    },
  });

  const pushCarrierMutation = useMutation({
    mutationFn: () => shippingApi.pushCarrier([orderId!], carrier),
    onSuccess: invalidateAll,
  });

  if (!orderId) return null;

  const nextAttemptStatus = (): OrderStatus => {
    const attempts = order?.callAttempts ?? 0;
    if (attempts === 0) return "ATTEMPT_1";
    if (attempts === 1) return "ATTEMPT_2";
    return "ATTEMPT_3";
  };

  const whatsappUrl =
    order?.whatsappUrl ||
    (order
      ? buildWhatsAppUrl({
          phone: order.customerPhone,
          customerName: order.customerName,
          reference: order.reference,
          productTitle: order.items?.[0]?.productTitle || "Commande Outily",
          wilayaName: order.wilaya?.nameFr || `Wilaya ${order.wilayaCode}`,
          totalDzd: order.totalDzd,
        })
      : "#");

  return (
    <Sheet
      open={Boolean(orderId)}
      onClose={onClose}
      title={order ? `Commande #${order.reference}` : "Chargement..."}
      subtitle={
        order ? `Reçue le ${formatDateTimeFr(order.createdAt)}` : undefined
      }
    >
      {order && (
        <div className="space-y-6 p-6">
          {/* Status & Call Actions */}
          <div className="flex items-center justify-between">
            <StatusPill status={order.status} />
            <span className="text-xs text-[#52525B] tabular-nums">
              {order.callAttempts} tentative(s)
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={`tel:${order.customerPhone}`}
              className="flex h-10 items-center justify-center gap-2 rounded-lg border border-[#E4E4E7] bg-white text-xs font-semibold text-[#111111] hover:bg-[#F9FAFB]"
            >
              <Phone className="h-4 w-4" strokeWidth={1.5} />
              <span dir="ltr">{order.customerPhone}</span>
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="flex h-10 items-center justify-center gap-2 rounded-lg border border-[#E4E4E7] bg-white text-xs font-semibold text-[#111111] hover:bg-[#F9FAFB]"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
              <span>WhatsApp Darja</span>
            </a>
          </div>

          {/* Primary Decision Actions */}
          <div className="grid grid-cols-2 gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              loading={statusMutation.isPending}
              onClick={() =>
                statusMutation.mutate({ status: nextAttemptStatus() })
              }
            >
              <PhoneMissed className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Tentative +1</span>
            </Button>

            <Button
              variant="secondary"
              size="sm"
              loading={statusMutation.isPending}
              onClick={() =>
                statusMutation.mutate({
                  status: "CALLBACK_SCHEDULED",
                  callbackAt: new Date(
                    Date.now() + 2 * 60 * 60 * 1000
                  ).toISOString(),
                })
              }
            >
              <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Rappel +2h</span>
            </Button>

            <Button
              variant="primary"
              size="md"
              loading={statusMutation.isPending}
              onClick={() => statusMutation.mutate({ status: "CONFIRMED" })}
              className="col-span-1"
            >
              <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />
              <span>Confirmer</span>
            </Button>

            <Button
              variant="danger-outline"
              size="md"
              onClick={() => setShowCancelBox((v) => !v)}
              className="col-span-1"
            >
              <XCircle className="h-4 w-4" strokeWidth={1.5} />
              <span>Annuler</span>
            </Button>
          </div>

          {showCancelBox && (
            <div className="rounded-xl border border-[#E4E4E7] bg-[#F9FAFB] p-4 space-y-3">
              <p className="text-xs font-semibold text-[#111111]">
                Motif d&apos;annulation
              </p>
              <Select
                value={cancelReason}
                onChange={(e) =>
                  setCancelReason(e.target.value as CancelReason)
                }
              >
                {CANCEL_REASONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </Select>
              <Button
                variant="primary"
                size="sm"
                loading={statusMutation.isPending}
                onClick={() =>
                  statusMutation.mutate({
                    status: "CANCELLED",
                    cancelReason,
                  })
                }
                className="w-full"
              >
                Confirmer l&apos;annulation
              </Button>
            </div>
          )}

          {/* Carrier Push when CONFIRMED */}
          {order.status === "CONFIRMED" && (
            <div className="rounded-xl border border-[#E4E4E7] bg-[#F9FAFB] p-4 space-y-3">
              <p className="text-xs font-semibold text-[#111111]">
                Expédition directe
              </p>
              <div className="flex gap-2">
                <Select
                  value={carrier}
                  onChange={(e) =>
                    setCarrier(e.target.value as SupportedCarrier)
                  }
                >
                  <option value="YALIDINE">Yalidine</option>
                  <option value="ZR_EXPRESS">ZR Express</option>
                  <option value="MAYSTRO">Maystro</option>
                  <option value="ECOTRACK">Ecotrack</option>
                </Select>
                <Button
                  size="md"
                  loading={pushCarrierMutation.isPending}
                  onClick={() => pushCarrierMutation.mutate()}
                >
                  <Truck className="h-4 w-4" strokeWidth={1.5} />
                  <span>Envoyer</span>
                </Button>
              </div>
            </div>
          )}

          {/* Items & Total */}
          <div className="rounded-xl border border-[#E4E4E7] p-4 space-y-2 text-xs">
            <p className="font-semibold text-[#111111]">Articles</p>
            {order.items?.map((item) => (
              <div key={item.id} className="flex justify-between text-[#52525B]">
                <span>
                  {item.quantity}x {item.productTitle}
                </span>
                <span className="font-medium text-[#111111] tabular-nums">
                  {formatDzd(item.unitPriceDzd * item.quantity)}
                </span>
              </div>
            ))}
            <div className="flex justify-between border-t border-[#E4E4E7] pt-2 text-sm font-bold text-[#111111]">
              <span>Total COD (Livraison incluse)</span>
              <span className="tabular-nums">{formatDzd(order.totalDzd)}</span>
            </div>
          </div>

          {/* Inline Wilaya / Commune / Delivery Editor */}
          <div className="rounded-xl border border-[#E4E4E7] p-4 space-y-3">
            <p className="text-xs font-semibold text-[#111111]">
              Modifier la livraison
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Select
                value={editWilaya}
                onChange={(e) => setEditWilaya(Number(e.target.value))}
              >
                {wilayas.map((w) => (
                  <option key={w.code} value={w.code}>
                    {String(w.code).padStart(2, "0")} - {w.nameFr}
                  </option>
                ))}
              </Select>
              <Input
                value={editCommune}
                onChange={(e) => setEditCommune(e.target.value)}
                placeholder="Commune"
              />
            </div>
            <div className="flex gap-2">
              <Select
                value={editDelivery}
                onChange={(e) =>
                  setEditDelivery(e.target.value as DeliveryType)
                }
              >
                <option value="STOP_DESK">Stop Desk</option>
                <option value="HOME">Domicile</option>
              </Select>
              <Button
                variant="secondary"
                loading={updateMutation.isPending}
                onClick={() =>
                  updateMutation.mutate({
                    wilayaCode: editWilaya,
                    commune: editCommune,
                    deliveryType: editDelivery,
                  })
                }
              >
                Enregistrer
              </Button>
            </div>
          </div>

          {/* Notes & OrderLog Timeline */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#111111]">
              Historique &amp; Notes
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!noteInput.trim()) return;
                noteMutation.mutate(noteInput.trim());
              }}
              className="flex gap-2"
            >
              <Input
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Ajouter une note interne..."
              />
              <Button
                type="submit"
                variant="secondary"
                loading={noteMutation.isPending}
              >
                Ajouter
              </Button>
            </form>

            <div className="space-y-2 border-s border-[#E4E4E7] ps-3">
              {order.logs?.map((log) => (
                <div key={log.id} className="text-xs">
                  <p className="font-medium text-[#111111]">{log.action}</p>
                  {log.note && <p className="text-[#52525B]">{log.note}</p>}
                  <p className="text-[10px] text-[#A1A1AA]">
                    {log.user?.name ? `${log.user.name} · ` : ""}
                    {formatDateTimeFr(log.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Sheet>
  );
}
