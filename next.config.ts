import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@dialectlabs/blinks",
    "@solana/wallet-adapter-base",
    "@solana/wallet-adapter-react",
    "@solana/wallet-adapter-react-ui",
  ],
};

export default nextConfig;
