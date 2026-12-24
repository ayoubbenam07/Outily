import type { Metadata } from "next";
import Script from "next/script";
import { Montserrat, IBM_Plex_Sans_Arabic } from "next/font/google";
import { Providers } from "@/components/providers/Providers";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "outily — Équipement outdoor & utilitaire en Algérie",
    template: "%s | outily",
  },
  description:
    "Lampes tactiques, matériel de camping et outils fiables livrés dans les 58 wilayas d'Algérie. Paiement à la livraison.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;

  return (
    <html
      lang="fr"
      dir="ltr"
      className={`${montserrat.variable} ${ibmPlexArabic.variable}`}
      suppressHydrationWarning
    >
      <body
        className="min-h-screen bg-[#FFFFFF] font-sans text-[#111111] antialiased"
        suppressHydrationWarning
      >
        {pixelId ? (
          <Script id="meta-pixel" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${pixelId}');
              fbq('track', 'PageView');
            `}
          </Script>
        ) : null}
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
