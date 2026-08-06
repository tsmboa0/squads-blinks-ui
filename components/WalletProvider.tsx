"use client";

import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import {
  ConnectionProvider,
  WalletProvider,
} from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import { useMemo, type ReactNode } from "react";
import { cluster, rpcUrl } from "@/lib/config";

import "@solana/wallet-adapter-react-ui/styles.css";

export default function AppWalletProvider({
  children,
}: {
  children: ReactNode;
}) {
  const endpoint = useMemo(() => rpcUrl(), []);
  const network = useMemo(() => {
    const c = cluster();
    if (c === "mainnet-beta") return WalletAdapterNetwork.Mainnet;
    if (c === "testnet") return WalletAdapterNetwork.Testnet;
    return WalletAdapterNetwork.Devnet;
  }, []);

  // Empty list: prefer injected Phantom/Solflare in-app browser providers.
  // `network` is reserved for future explicit adapters.
  void network;
  const wallets = useMemo(() => [], []);

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>{children}</WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
