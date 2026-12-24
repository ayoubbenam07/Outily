"use client";

import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { captureUtmFromUrl } from "@/lib/metaPixel";
import { useLangStore } from "@/stores/useLangStore";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  const lang = useLangStore((s) => s.lang);

  React.useEffect(() => {
    captureUtmFromUrl();
  }, []);

  React.useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
