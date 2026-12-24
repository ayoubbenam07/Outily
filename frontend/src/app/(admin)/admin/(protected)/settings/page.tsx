"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RoleGuard } from "@/components/admin/RoleGuard";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { settingsApi } from "@/lib/api/settings.api";
import { queryKeys } from "@/lib/queryKeys";
import type { Role } from "@/types/api.types";

const SETTING_KEYS = [
  { key: "announcement_bar", label: "Barre d'annonce boutique", type: "text" },
  { key: "whatsapp_number", label: "Numéro WhatsApp support", type: "text" },
  { key: "meta_pixel_id", label: "Meta Pixel ID", type: "text" },
  { key: "meta_capi_token", label: "Meta CAPI Token", type: "password" },
  { key: "yalidine_api_id", label: "Yalidine API ID", type: "password" },
  { key: "yalidine_api_token", label: "Yalidine API Token", type: "password" },
];

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const [formMap, setFormMap] = React.useState<Record<string, string>>({});
  const [newName, setNewName] = React.useState("");
  const [newEmail, setNewEmail] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [newRole, setNewRole] = React.useState<Role>("CONFIRMATEUR");

  const { data: settings } = useQuery({
    queryKey: queryKeys.admin.settings(),
    queryFn: settingsApi.getSettings,
  });

  const { data: users = [] } = useQuery({
    queryKey: queryKeys.admin.users(),
    queryFn: settingsApi.listUsers,
  });

  React.useEffect(() => {
    if (settings) {
      setFormMap(settings);
    }
  }, [settings]);

  const saveSettingsMutation = useMutation({
    mutationFn: () =>
      settingsApi.upsertSettings(
        SETTING_KEYS.map((s) => ({
          key: s.key,
          value: formMap[s.key] ?? "",
        }))
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.settings() });
    },
  });

  const createUserMutation = useMutation({
    mutationFn: () =>
      settingsApi.createUser({
        name: newName,
        email: newEmail,
        password: newPassword,
        role: newRole,
      }),
    onSuccess: () => {
      setNewName("");
      setNewEmail("");
      setNewPassword("");
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.users() });
    },
  });

  const toggleUserMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      settingsApi.toggleUserActive(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.users() });
    },
  });

  return (
    <RoleGuard requireAdmin>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold tracking-[-0.02em] text-[#111111]">
            Paramètres &amp; Équipe
          </h1>
          <p className="text-xs text-[#52525B]">
            Boutique, Meta Pixel / CAPI, clés transporteurs et gestion RBAC.
          </p>
        </div>

        {/* Storefront, Pixel & Carrier Keys */}
        <Card className="space-y-4">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle>Configuration Storefront &amp; Intégrations</CardTitle>
              <p className="text-xs text-[#52525B]">
                Clés API et paramètres généraux
              </p>
            </div>
            <Button
              size="sm"
              loading={saveSettingsMutation.isPending}
              onClick={() => saveSettingsMutation.mutate()}
            >
              Enregistrer
            </Button>
          </CardHeader>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {SETTING_KEYS.map((item) => (
              <div key={item.key}>
                <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
                  {item.label}
                </label>
                <Input
                  type={item.type}
                  value={formMap[item.key] ?? ""}
                  onChange={(e) =>
                    setFormMap((prev) => ({
                      ...prev,
                      [item.key]: e.target.value,
                    }))
                  }
                />
              </div>
            ))}
          </div>
        </Card>

        {/* Staff RBAC Management */}
        <Card className="space-y-5">
          <CardHeader className="pb-0">
            <CardTitle>Équipe &amp; Rôles RBAC</CardTitle>
            <p className="text-xs text-[#52525B]">
              Ajoutez des confirmateurs ou administrateurs.
            </p>
          </CardHeader>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newName || !newEmail || !newPassword) return;
              createUserMutation.mutate();
            }}
            className="grid grid-cols-1 gap-3 md:grid-cols-5"
          >
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nom"
            />
            <Input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Email"
            />
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mot de passe"
            />
            <Select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as Role)}
            >
              <option value="CONFIRMATEUR">CONFIRMATEUR</option>
              <option value="ADMIN">ADMIN</option>
            </Select>
            <Button type="submit" loading={createUserMutation.isPending}>
              Ajouter
            </Button>
          </form>

          <div className="divide-y divide-[#E4E4E7] rounded-xl border border-[#E4E4E7]">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#111111]">{u.name}</p>
                  <p className="text-[#52525B]">{u.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="neutral">{u.role}</Badge>
                  <Switch
                    checked={Boolean(u.isActive)}
                    onCheckedChange={(val) =>
                      toggleUserMutation.mutate({ id: u.id, isActive: val })
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </RoleGuard>
  );
}
