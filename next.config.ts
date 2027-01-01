import withBundleAnalyzer from "@next/bundle-analyzer";
import type { NextConfig } from "next";

import { env } from "./data/env/server";

const config: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb"
    }
  },
  images: {
    remotePatterns: [
      new URL("https://lh3.googleusercontent.com/**"),
      new URL("https://kytzzajvfnibphyzgwcz.supabase.co/storage/v1/**")
    ]
  },
  reactCompiler: true,
  reactStrictMode: true,
  async rewrites() {
    return [
      { destination: "/api/health", source: "/healthz" },
      { destination: "/api/health", source: "/api/healthz" },
      { destination: "/api/health", source: "/health" },
      { destination: "/api/health", source: "/ping" }
    ];
  }
};

export default withBundleAnalyzer({ enabled: env.ANALYZE })(config);
