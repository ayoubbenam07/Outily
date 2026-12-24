"use client";

import * as React from "react";
import { AnnouncementBar } from "@/components/store/AnnouncementBar";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { CartDrawer } from "@/components/store/CartDrawer";
import { useStoreUiStore } from "@/stores/useStoreUiStore";

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const adFocusActive = useStoreUiStore((s) => s.adFocusActive);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <AnnouncementBar />
      <Navbar adFocusActive={adFocusActive} />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
