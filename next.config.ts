import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  logging: {
    serverFunctions: false,
    incomingRequests: { ignore: [/^\/(?:reset-password|partner\/activate)(?:[/?]|$)/] },
  },
  async headers() {
    return [{
      source: "/partner/activate",
      headers: [
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "Cache-Control", value: "private, no-store" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
      ],
    }];
  },
  partialPrefetching: true,
};

export default nextConfig;
