import * as React from "react";
import type { Metadata } from "next";
import { MerciClient } from "@/components/store/MerciClient";

export const metadata: Metadata = {
  title: "Confirmation de commande",
  description: "Votre commande Outily a été enregistrée avec succès.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/merci" },
};

export default function MerciPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-16 text-center md:py-24">
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#111111]">
            Confirmation de commande
          </h1>
          <p className="mt-2 text-sm text-[#52525B]">Chargement...</p>
        </div>
      }
    >
      <MerciClient />
    </React.Suspense>
  );
}
