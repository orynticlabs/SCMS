import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The product opens in the admin panel (unauthenticated visitors land on /admin/login).
  async redirects() {
    return [{ source: "/", destination: "/admin", permanent: false }];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "images.pexels.com" },
    ],
  },
  experimental: { optimizePackageImports: ["lucide-react", "recharts"] },
};

export default nextConfig;
