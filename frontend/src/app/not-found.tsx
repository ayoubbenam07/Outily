import Link from "next/link";
import { Logo } from "@/components/shared/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center">
      <Logo href="/" className="mb-8" />
      <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#A1A1AA]">
        Erreur 404
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#111111]">
        Page introuvable
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#52525B]">
        La page que vous recherchez n&apos;existe pas ou a été déplacée.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-[#111111] px-5 text-sm font-medium text-white transition-colors hover:bg-[#27272A]"
      >
        Retour à l&apos;accueil
      </Link>
    </main>
  );
}
