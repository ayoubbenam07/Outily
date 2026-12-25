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

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://outily.vercel.app"
).replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Outily — Équipement outdoor en Algérie",
    template: "%s | Outily",
  },
  description:
    "Lampes tactiques, camping et outils livrés dans les 58 wilayas d'Algérie. Paiement à la livraison.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "fr_DZ",
    url: siteUrl,
    siteName: "Outily",
    title: "Outily — Équipement outdoor en Algérie",
    description:
      "Lampes tactiques, camping et outils livrés dans les 58 wilayas d'Algérie. Paiement à la livraison.",
    images: [
      {
        url: "/images/outily-logo.png",
        width: 1200,
        height: 630,
        alt: "Outily — Équipement outdoor en Algérie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Outily — Équipement outdoor en Algérie",
    description:
      "Lampes tactiques, camping et outils livrés dans les 58 wilayas d'Algérie. Paiement à la livraison.",
    images: ["/images/outily-logo.png"],
  },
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Outily",
              url: siteUrl,
              logo: `${siteUrl}/images/outily-logo.png`,
              contactPoint: {
                "@type": "ContactPoint",
                telephone: "+213555002458",
                contactType: "customer service",
                areaServed: "DZ",
                availableLanguage: ["French", "Arabic"],
              },
            }),
          }}
        />
      </body>
    </html>
  );
}
