"use client";

import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { StatusPill } from "@/components/shared/StatusPill";
import { Badge } from "@/components/ui/badge";
import { cn, formatDateTimeFr, formatDzd } from "@/lib/utils";
import type { Order } from "@/types/api.types";

interface OrdersTableProps {
  orders: Order[];
  activeOrderId: string | null;
  onSelectOrder: (order: Order) => void;
  onQuickConfirm: (order: Order) => void;
}

export function OrdersTable({
  orders,
  activeOrderId,
  onSelectOrder,
  onQuickConfirm,
}: OrdersTableProps) {
  const [cursorIndex, setCursorIndex] = React.useState(0);

  React.useEffect(() => {
    if (orders.length === 0) return;
    if (cursorIndex >= orders.length) {
      setCursorIndex(0);
    }
  }, [orders.length, cursorIndex]);

  // Keyboard shortcuts: J / K / Enter / C
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      if (orders.length === 0) return;

      const key = e.key.toLowerCase();
      if (key === "j") {
        e.preventDefault();
        setCursorIndex((i) => Math.min(i + 1, orders.length - 1));
      } else if (key === "k") {
        e.preventDefault();
        setCursorIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter") {
        const current = orders[cursorIndex];
        if (current) {
          e.preventDefault();
          onSelectOrder(current);
        }
      } else if (key === "c") {
        const current = orders[cursorIndex];
        if (
          current &&
          (current.status === "NEW" ||
            current.status.startsWith("ATTEMPT") ||
            current.status === "CALLBACK_SCHEDULED")
        ) {
          e.preventDefault();
          onQuickConfirm(current);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [orders, cursorIndex, onSelectOrder, onQuickConfirm]);

  const columns = React.useMemo<ColumnDef<Order>[]>(
    () => [
      {
        header: "Réf",
        accessorKey: "reference",
        cell: ({ row }) => (
          <div className="space-y-1">
            <span className="font-semibold text-[#111111] tabular-nums">
              #{row.original.reference}
            </span>
            <div className="flex flex-wrap gap-1">
              {row.original.isDuplicate24h && (
                <Badge variant="outline" className="text-[9px] px-1.5 py-0">
                  DOUBLON
                </Badge>
              )}
              {row.original.isSuspectBlacklist && (
                <Badge
                  variant="solid"
                  className="bg-[#EF4444] text-[9px] px-1.5 py-0"
                >
                  RISQUE
                </Badge>
              )}
            </div>
          </div>
        ),
      },
      {
        header: "Client",
        accessorKey: "customerName",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-[#111111]">
              {row.original.customerName}
            </p>
            <p className="text-[11px] text-[#52525B] tabular-nums" dir="ltr">
              {row.original.customerPhone}
            </p>
          </div>
        ),
      },
      {
        header: "Wilaya",
        accessorKey: "wilayaCode",
        cell: ({ row }) => (
          <div className="text-xs">
            <p className="font-medium text-[#111111]">
              {String(row.original.wilayaCode).padStart(2, "0")} -{" "}
              {row.original.wilaya?.nameFr || ""}
            </p>
            <p className="text-[11px] text-[#52525B]">
              {row.original.commune} ·{" "}
              {row.original.deliveryType === "STOP_DESK"
                ? "Stop Desk"
                : "Domicile"}
            </p>
          </div>
        ),
      },
      {
        header: "Total",
        accessorKey: "totalDzd",
        cell: ({ row }) => (
          <span className="font-semibold text-[#111111] tabular-nums">
            {formatDzd(row.original.totalDzd)}
          </span>
        ),
      },
      {
        header: "Statut",
        accessorKey: "status",
        cell: ({ row }) => <StatusPill status={row.original.status} />,
      },
      {
        header: "Date",
        accessorKey: "createdAt",
        cell: ({ row }) => (
          <span className="text-[11px] text-[#52525B] whitespace-nowrap">
            {formatDateTimeFr(row.original.createdAt)}
          </span>
        ),
      },
    ],
    []
  );

  const table = useReactTable({
    data: orders,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E4E4E7] bg-[#F9FAFB] text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => (
                  <th key={header.id} className="px-4 py-3">
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-[#E4E4E7]">
            {table.getRowModel().rows.map((row, idx) => {
              const selected =
                row.original.id === activeOrderId || idx === cursorIndex;
              return (
                <tr
                  key={row.id}
                  onClick={() => {
                    setCursorIndex(idx);
                    onSelectOrder(row.original);
                  }}
                  className={cn(
                    "cursor-pointer transition-colors",
                    selected ? "bg-[#F4F4F5]/70" : "hover:bg-[#F9FAFB]"
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3 align-middle">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-[#E4E4E7] bg-[#F9FAFB] px-4 py-2 text-[11px] text-[#A1A1AA]">
        <span>Raccourcis: J/K naviguer · Entrée ouvrir · C confirmer</span>
        <span className="tabular-nums">{orders.length} commandes affichées</span>
      </div>
    </div>
  );
}
