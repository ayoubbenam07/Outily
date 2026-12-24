"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/admin/Sidebar";
import { Topbar } from "@/components/admin/Topbar";
import { RoleGuard } from "@/components/admin/RoleGuard";
import { Skeleton } from "@/components/ui/skeleton";
import { apiClient } from "@/lib/api/client";
import { useAuthStore } from "@/stores/useAuthStore";
import type { ApiSuccess, AuthUser } from "@/types/api.types";

export default function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { accessToken, user, isInitialized, setSession, clearSession } =
    useAuthStore();

  React.useEffect(() => {
    let active = true;
    async function bootstrap() {
      if (accessToken && user) return;
      try {
        const res = await apiClient.post<
          ApiSuccess<{ accessToken: string; user: AuthUser }>
        >("/auth/refresh");
        if (!active) return;
        setSession(res.data.data.accessToken, res.data.data.user);
      } catch {
        if (!active) return;
        clearSession();
        router.replace("/admin/login");
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, [accessToken, user, setSession, clearSession, router]);

  if (!isInitialized || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F9FAFB] p-8">
        <div className="w-full max-w-md space-y-3">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] lg:ps-[240px]">
      <Sidebar />
      <div className="flex min-h-screen flex-col">
        <Topbar />
        <main className="flex-1 bg-[#F9FAFB]/60 p-4 md:p-6">
          <RoleGuard>{children}</RoleGuard>
        </main>
      </div>
    </div>
  );
}
