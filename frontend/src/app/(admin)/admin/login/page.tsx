"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiClient, getApiErrorMessage } from "@/lib/api/client";
import {
  loginSchema,
  type LoginFormValues,
} from "@/lib/validators/admin.schemas";
import { useAuthStore } from "@/stores/useAuthStore";
import type { ApiSuccess, AuthUser } from "@/types/api.types";

export default function AdminLoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const res = await apiClient.post<
        ApiSuccess<{ accessToken: string; user: AuthUser }>
      >("/auth/login", values);
      const { accessToken, user } = res.data.data;
      setSession(accessToken, user);
      router.replace(user.role === "CONFIRMATEUR" ? "/admin/orders" : "/admin");
    } catch (err) {
      setServerError(
        getApiErrorMessage(err, "Identifiants invalides. Vérifiez votre email.")
      );
    }
  };

  return (
    <main className="bg-light-grid flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-[#E4E4E7] bg-white p-8">
        <div className="flex flex-col items-center text-center">
          <Logo href="/" />
          <div className="mt-6 flex h-10 w-10 items-center justify-center rounded-full border border-[#E4E4E7] bg-[#F9FAFB]">
            <Lock className="h-4 w-4 text-[#111111]" strokeWidth={1.5} />
          </div>
          <h1 className="mt-4 text-xl font-bold tracking-[-0.02em] text-[#111111]">
            Console Outily
          </h1>
          <p className="mt-1 text-xs text-[#52525B]">
            Connectez-vous pour accéder aux opérations COD.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
              Email
            </label>
            <Input
              {...register("email")}
              type="email"
              placeholder="admin@outily.dz"
              error={Boolean(errors.email)}
            />
            {errors.email && (
              <p className="mt-1 text-[11px] text-[#EF4444]">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
              Mot de passe
            </label>
            <Input
              {...register("password")}
              type="password"
              placeholder="••••••••"
              error={Boolean(errors.password)}
            />
            {errors.password && (
              <p className="mt-1 text-[11px] text-[#EF4444]">
                {errors.password.message}
              </p>
            )}
          </div>

          {serverError && (
            <p className="rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/5 px-3 py-2 text-xs text-[#EF4444]">
              {serverError}
            </p>
          )}

          <Button type="submit" loading={isSubmitting} className="w-full">
            Se connecter
          </Button>
        </form>
      </div>
    </main>
  );
}
