import { Suspense } from "react";
import MotionBackdrop from "@/components/MotionBackdrop";
import VoteBlink from "@/components/VoteBlink";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function VotePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const proposal = param(params.proposal);
  const transaction = param(params.transaction);

  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden">
      <MotionBackdrop />

      <main className="relative z-10 flex flex-1 flex-col items-center justify-center gap-8 px-4 py-16">
        <div className="home-enter text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--signal)]">
            Squads Blinks
          </p>
          {/*
          <h1
            className="mt-3 text-3xl font-semibold tracking-tight text-[var(--foreground)]"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            Vote / execute
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--fog)]">
            Review the on-chain proposal, then Approve, Reject, or Execute with
            your wallet.
          </p>
          */}
        </div>
        <div className="home-enter home-enter-delay-1 w-full max-w-md">
          <Suspense
            fallback={
              <div
                className="flex min-h-[280px] w-full items-center justify-center"
                role="status"
                aria-label="Loading"
              >
                <div className="h-12 w-12 animate-spin rounded-full border-[3px] border-[var(--line)] border-t-[var(--signal)]" />
              </div>
            }
          >
            <VoteBlink proposal={proposal} transaction={transaction} />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

function param(v: string | string[] | undefined): string {
  if (Array.isArray(v)) return v[0] ?? "";
  return v ?? "";
}
