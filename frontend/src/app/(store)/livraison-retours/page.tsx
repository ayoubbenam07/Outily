import type { Metadata } from "next";
import { Building2, Home, RefreshCw, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Livraison 58 Wilayas & Retours",
  description:
    "Livraison bureau ou domicile en 24–72h dans les 58 wilayas. Vérifiez votre colis avant de payer et profitez d'un échange 7 jours.",
  alternates: {
    canonical: "/livraison-retours",
  },
};

export default function LivraisonRetoursPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 md:px-8 md:py-24 space-y-10">
      <div className="space-y-3 border-b border-[#E4E4E7] pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#52525B]">
          LIVRAISON &amp; GARANTIE
        </p>
        <h1 className="text-3xl font-bold tracking-[-0.03em] text-[#111111] md:text-4xl">
          Livraison 58 Wilayas &amp; Vérification avant paiement
        </h1>
        <p className="text-[15px] text-[#52525B]">
          Commandez en toute sérénité : aucun paiement en ligne requis.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#E4E4E7] p-6 space-y-2">
          <Building2 className="h-5 w-5 text-[#111111]" strokeWidth={1.5} />
          <h2 className="text-base font-semibold text-[#111111]">
            Bureau
          </h2>
          <p className="text-sm text-[#52525B]">
            Retrait rapide au bureau du transporteur le plus proche (Yalidine,
            ZR Express, Maystro). Délai moyen 24–48h pour le Nord, 48–72h pour
            les Hauts-Plateaux et le Sud.
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E4E7] p-6 space-y-2">
          <Home className="h-5 w-5 text-[#111111]" strokeWidth={1.5} />
          <h2 className="text-base font-semibold text-[#111111]">
            Livraison à Domicile
          </h2>
          <p className="text-sm text-[#52525B]">
            Le livreur vous appelle avant de passer à votre adresse ou lieu de
            travail.
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E4E7] p-6 space-y-2">
          <ShieldCheck className="h-5 w-5 text-[#111111]" strokeWidth={1.5} />
          <h2 className="text-base font-semibold text-[#111111]">
            Vérification avant paiement
          </h2>
          <p className="text-sm text-[#52525B]">
            Vous avez le droit d&apos;ouvrir et de vérifier le bon fonctionnement du
            produit devant le livreur avant de régler le montant.
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E4E7] p-6 space-y-2">
          <RefreshCw className="h-5 w-5 text-[#111111]" strokeWidth={1.5} />
          <h2 className="text-base font-semibold text-[#111111]">
            Échange 7 jours
          </h2>
          <p className="text-sm text-[#52525B]">
            En cas de défaut de fabrication constaté dans les 7 jours suivant la
            réception, nous échangeons le produit sans frais.
          </p>
        </div>
      </div>
    </div>
  );
}
