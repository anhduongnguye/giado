import type { NextConfig } from "next";

const buildingForWorkers = process.env.GIADO_WORKERS_BUILD === "1";

const nextConfig: NextConfig = {
  cacheComponents: !buildingForWorkers,
  devIndicators: false,
  partialPrefetching: !buildingForWorkers,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/product-images/**",
        search: "",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/v1/store",
        destination: "/api/v1/public/store",
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
