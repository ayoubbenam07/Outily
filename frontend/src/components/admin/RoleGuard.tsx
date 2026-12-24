"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/useAuthStore";

const ADMIN_ONLY_PREFIXES = [
  "/admin/finance",
  "/admin/analytics",
  "/admin/settings",
  "/admin/users",
];

export function RoleGuard({
  children,
  requireAdmin = false,
}: {
  children: React.ReactNode;
  requireAdmin?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const isForbidden =
    user?.role === "CONFIRMATEUR" &&
    (requireAdmin ||
      ADMIN_ONLY_PREFIXES.some((prefix) => pathname.startsWith(prefix)));

  React.useEffect(() => {
    if (isForbidden) {
      router.replace("/admin/orders");
    }
  }, [isForbidden, router]);

  if (isForbidden) {
    return null;
  }

  return <>{children}</>;
}
