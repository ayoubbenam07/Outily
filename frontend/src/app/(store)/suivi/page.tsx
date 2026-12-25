import * as React from "react";
import type { Metadata } from "next";
import { SuiviClient } from "@/components/store/SuiviClient";

export const metadata: Metadata = {
  title: "Suivi de commande",
  description:
    "Suivez l'état de votre commande Outily en temps réel avec votre référence et votre numéro de téléphone.",
  alternates: {
    canonical: "/suivi",
  },
  openGraph: {
    title: "Suivi de commande | Outily",
    description:
      "Suivez l'état de votre commande Outily en temps réel avec votre référence et votre numéro de téléphone.",
  },
};

export default function SuiviPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-16 text-center md:py-24">
          <h1 className="text-3xl font-bold tracking-[-0.03em] text-[#111111]">
            Suivi de commande
          </h1>
          <p className="mt-2 text-sm text-[#52525B]">Chargement...</p>
        </div>
      }
    >
      <SuiviClient />
    </React.Suspense>
  );
}
