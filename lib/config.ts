import { CLUSTER } from "./squads/ids";

/** Public RPC endpoint (server + client). */
export function rpcUrl(): string {
  return (
    process.env.NEXT_PUBLIC_RPC_URL ??
    process.env.RPC_URL ??
    "https://api.devnet.solana.com"
  );
}

/** Cluster label for Actions headers / wallet adapter. */
export function cluster(): "devnet" | "mainnet-beta" | "testnet" {
  const raw = (process.env.NEXT_PUBLIC_CLUSTER ?? CLUSTER).toLowerCase();
  if (raw === "mainnet" || raw === "mainnet-beta") return "mainnet-beta";
  if (raw === "testnet") return "testnet";
  return "devnet";
}

/** Absolute site origin when known (Vercel / custom). */
export function siteOrigin(reqUrl?: string): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  if (reqUrl) {
    return new URL(reqUrl).origin;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}
