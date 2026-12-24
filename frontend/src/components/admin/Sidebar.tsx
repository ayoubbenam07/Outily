"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  Box,
  LayoutDashboard,
  LogOut,
  MapPin,
  PhoneCall,
  Settings,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { ordersApi } from "@/lib/api/orders.api";
import { apiClient } from "@/lib/api/client";
import { queryKeys } from "@/lib/queryKeys";
import { useAuthStore } from "@/stores/useAuthStore";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  adminOnly?: boolean;
  badgeKey?: "newOrders";
}

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "Vue d'ensemble", icon: LayoutDashboard },
  {
    href: "/admin/orders",
    label: "Commandes",
    icon: PhoneCall,
    badgeKey: "newOrders",
  },
  { href: "/admin/shipping", label: "Expéditions & Retours", icon: Truck },
  { href: "/admin/products", label: "Produits", icon: Box },
  {
    href: "/admin/finance",
    label: "Finances & P&L",
    icon: Wallet,
    adminOnly: true,
  },
  { href: "/admin/customers", label: "Clients", icon: Users },
  { href: "/admin/wilayas", label: "58 Wilayas", icon: MapPin },
  {
    href: "/admin/analytics",
    label: "Analytics & UTM",
    icon: BarChart3,
    adminOnly: true,
  },
  {
    href: "/admin/settings",
    label: "Paramètres",
    icon: Settings,
    adminOnly: true,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);

  const { data: newOrdersMeta } = useQuery({
    queryKey: queryKeys.admin.orderCounts(),
    queryFn: () => ordersApi.list({ status: "NEW", limit: 1 }),
    enabled: Boolean(user),
    refetchInterval: 30_000,
  });

  const newCount = newOrdersMeta?.meta?.total ?? 0;

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.adminOnly || user?.role === "ADMIN"
  );

  const handleLogout = async () => {
    try {
      await apiClient.post("/auth/logout");
    } catch {
      // Ignore error
    }
    clearSession();
    router.replace("/admin/login");
  };

  return (
    <aside className="fixed inset-y-0 start-0 z-30 hidden w-[240px] flex-col border-e border-[#E4E4E7] bg-[#F9FAFB] lg:flex">
      <div className="flex h-14 items-center border-b border-[#E4E4E7] px-5">
        <Logo href="/admin" />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                active
                  ? "bg-white text-[#111111] border border-[#E4E4E7]"
                  : "text-[#52525B] hover:bg-white/70 hover:text-[#111111] border border-transparent"
              )}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" strokeWidth={1.5} />
                <span>{item.label}</span>
              </span>
              {item.badgeKey === "newOrders" && newCount > 0 && (
                <span className="rounded-full bg-[#111111] px-2 py-0.5 text-[10px] font-semibold text-white tabular-nums">
                  {newCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[#E4E4E7] p-3">
        <div className="mb-2 flex items-center justify-between px-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#111111]">
              {user?.name || "Équipe"}
            </p>
            <p className="text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              {user?.role || "STAFF"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#52525B] transition-colors hover:bg-white hover:text-[#111111]"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
}
