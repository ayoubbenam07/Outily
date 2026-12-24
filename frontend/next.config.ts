import path from "node:path";
import type { NextConfig } from "next";

const rawPublicUrl =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/v1\/?$/, "").trim() ?? "";

const backendOrigin =
  process.env.BACKEND_ORIGIN?.trim() ||
  (rawPublicUrl.startsWith("http")
    ? rawPublicUrl
    : "https://outily-backend.vercel.app");

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "localhost",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendOrigin}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
