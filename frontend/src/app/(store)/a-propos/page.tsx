import type { Metadata } from "next";
import Link from "next/link";
import { Phone, MessageCircle, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "À propos d'Outily",
  description:
    "Découvrez Outily : équipements outdoor et utilitaires testés à Alger, livrés dans les 58 wilayas avec paiement à la livraison.",
  alternates: {
    canonical: "/a-propos",
  },
};

export default function AProposPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 md:px-8 md:py-24 space-y-12">
      <div className="space-y-4 border-b border-[#E4E4E7] pb-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#52525B]">
          À PROPOS D&apos;OUTILY
        </p>
        <h1 className="text-3xl font-bold tracking-[-0.03em] text-[#111111] md:text-4xl">
          Du matériel fiable pour la route, la montagne et les imprévus.
        </h1>
        <p className="text-[15px] leading-relaxed text-[#52525B]">
          Outily sélectionne et teste des équipements d&apos;éclairage tactique,
          de camping et d&apos;outillage compact adaptés aux réalités du terrain en
          Algérie. Chaque commande est vérifiée à Alger avant expédition vers
          les 58 wilayas.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-6 space-y-2">
          <ShieldCheck className="h-5 w-5 text-[#111111]" strokeWidth={1.5} />
          <h2 className="text-base font-semibold text-[#111111]">
            Contrôle avant envoi
          </h2>
          <p className="text-sm text-[#52525B]">
            Chaque lampe et outil est testé manuellement avant emballage.
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E4E7] bg-white p-6 space-y-2">
          <Phone className="h-5 w-5 text-[#111111]" strokeWidth={1.5} />
          <h2 className="text-base font-semibold text-[#111111]">
            Support téléphonique
          </h2>
          <p className="text-sm text-[#52525B] tabular-nums">
            0555 00 24 58 · Dim.–Jeu. 09:00–18:00
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E4E7] bg-white p-6 space-y-2">
          <MessageCircle className="h-5 w-5 text-[#111111]" strokeWidth={1.5} />
          <h2 className="text-base font-semibold text-[#111111]">
            WhatsApp Direct
          </h2>
          <p className="text-sm text-[#52525B]">
            Assistance rapide pour vos commandes et conseils techniques.
          </p>
        </div>
      </div>

      <div>
        <Link
          href="/catalogue"
          className="inline-flex h-11 items-center justify-center rounded-lg bg-[#111111] px-6 text-sm font-medium text-white hover:bg-[#27272A]"
        >
          Explorer le catalogue
        </Link>
      </div>
    </div>
  );
}
