import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // next-mdx-remote handles MDX rendering at runtime (no loader needed)
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.debthydra.com" }],
        destination: "https://debthydra.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
