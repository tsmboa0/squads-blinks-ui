"use client";

import { Blink, useBlink } from "@dialectlabs/blinks";
import { useBlinkSolanaWalletAdapter } from "@dialectlabs/blinks/hooks/solana";
import { useMemo } from "react";
import { rpcUrl } from "@/lib/config";

type Props = {
  proposal: string;
  transaction: string;
};

export default function VoteBlink({ proposal, transaction }: Props) {
  const endpoint = useMemo(() => rpcUrl(), []);
  const actionApiUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    const u = new URL("/api/actions/vote", window.location.origin);
    u.searchParams.set("proposal", proposal);
    u.searchParams.set("transaction", transaction);
    return `solana-action:${u.toString()}`;
  }, [proposal, transaction]);

  const { blink, isLoading } = useBlink({ url: actionApiUrl });
  const { adapter } = useBlinkSolanaWalletAdapter(endpoint);

  if (!proposal || !transaction) {
    return (
      <p className="text-zinc-400">
        Missing <code>proposal</code> or <code>transaction</code> query param.
      </p>
    );
  }

  if (!actionApiUrl || isLoading || !blink) {
    return (
      <div
        className="flex min-h-[280px] w-full items-center justify-center"
        role="status"
        aria-label="Loading"
      >
        <div className="h-12 w-12 animate-spin rounded-full border-[3px] border-[var(--line)] border-t-[var(--signal)]" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      {/*
        Dialect defaults to securityLevel="only-trusted" (dial.to registry).
        Localhost / self-hosted origins are "unknown", which blocks buttons.
        "non-malicious" allows unknown hosts that aren't flagged malicious —
        correct for our own Action host. Use "all" only if you also need
        malicious-listed URLs (not recommended).
      */}
      <Blink
        stylePreset="x-dark"
        adapter={adapter}
        blink={blink}
        securityLevel="non-malicious"
      />
    </div>
  );
}
