import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/pyq",
        destination: "/pyqs",
        permanent: true,
      },
      {
        source: "/mock-tests",
        destination: "/tests",
        permanent: true,
      },
      {
        source: "/answer-lab",
        destination: "/mains-writing",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
