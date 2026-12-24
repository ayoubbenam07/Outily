"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductFormTabs } from "@/components/admin/products/ProductFormTabs";

export default function NewProductPage() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/products"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#111111]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        </Link>
        <div>
          <h1 className="text-xl font-bold tracking-[-0.02em] text-[#111111]">
            Nouveau produit
          </h1>
          <p className="text-xs text-[#52525B]">
            Configurez la fiche, le COGS et la page de destination pub.
          </p>
        </div>
      </div>

      <ProductFormTabs />
    </div>
  );
}
