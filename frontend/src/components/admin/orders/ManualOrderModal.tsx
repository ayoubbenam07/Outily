"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ordersApi } from "@/lib/api/orders.api";
import { storeApi } from "@/lib/api/store.api";
import { getApiErrorMessage } from "@/lib/api/client";
import { queryKeys } from "@/lib/queryKeys";
import {
  manualOrderSchema,
  type ManualOrderFormValues,
} from "@/lib/validators/admin.schemas";

export function ManualOrderModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const { data: wilayas = [] } = useQuery({
    queryKey: queryKeys.store.wilayas(),
    queryFn: storeApi.getWilayas,
    enabled: open,
  });

  const { data: productsData } = useQuery({
    queryKey: queryKeys.store.products({ limit: 50 }),
    queryFn: () => storeApi.listProducts({ limit: 50 }),
    enabled: open,
  });
  const products = productsData?.items ?? [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ManualOrderFormValues>({
    resolver: zodResolver(manualOrderSchema),
    defaultValues: {
      wilayaCode: 16,
      deliveryType: "STOP_DESK",
      quantity: 1,
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: ManualOrderFormValues) =>
      ordersApi.createManual({
        customerName: values.customerName,
        customerPhone: values.customerPhone,
        wilayaCode: values.wilayaCode,
        commune: values.commune,
        address: values.address || undefined,
        deliveryType: values.deliveryType,
        internalNotes: values.internalNotes || undefined,
        items: [
          {
            productId: values.productId,
            bundleId: values.bundleId || null,
            quantity: values.quantity,
          },
        ],
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.orderCounts() });
      reset();
      onClose();
    },
    onError: (err) => setServerError(getApiErrorMessage(err)),
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Nouvelle commande manuelle"
      subtitle="Saisie directe (WhatsApp, Messenger, Téléphone)"
    >
      <form
        onSubmit={handleSubmit((v) => {
          setServerError(null);
          createMutation.mutate(v);
        })}
        className="space-y-3"
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Input
              {...register("customerName")}
              placeholder="Nom complet"
              error={Boolean(errors.customerName)}
            />
          </div>
          <div>
            <Input
              {...register("customerPhone")}
              placeholder="0550 00 00 00"
              dir="ltr"
              error={Boolean(errors.customerPhone)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Select {...register("wilayaCode", { valueAsNumber: true })}>
            {wilayas.map((w) => (
              <option key={w.code} value={w.code}>
                {String(w.code).padStart(2, "0")} - {w.nameFr}
              </option>
            ))}
          </Select>
          <Input
            {...register("commune")}
            placeholder="Commune"
            error={Boolean(errors.commune)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Select
            {...register("productId")}
            error={Boolean(errors.productId)}
          >
            <option value="">Choisir un produit</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.titleFr} ({p.priceDzd} DA)
              </option>
            ))}
          </Select>
          <Select {...register("deliveryType")}>
            <option value="STOP_DESK">Stop Desk</option>
            <option value="HOME">À Domicile</option>
          </Select>
        </div>

        <Input {...register("address")} placeholder="Adresse (optionnel)" />
        <Input
          {...register("internalNotes")}
          placeholder="Note interne (ex: Source WhatsApp)"
        />

        {serverError && <p className="text-xs text-[#EF4444]">{serverError}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" loading={createMutation.isPending}>
            Créer la commande
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
