import Link from "next/link";
import MotionBackdrop from "@/components/MotionBackdrop";

export default function Home() {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden">
      <MotionBackdrop />

      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-12 px-6 py-20 sm:py-28">
        <header className="home-enter space-y-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--signal)]">
            OSS · self-hostable
          </p>
          <h1
            className="text-[clamp(2.6rem,8vw,3.75rem)] font-semibold leading-[0.95] tracking-tight text-[var(--foreground)]"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            Squads
            <br />
            <span className="text-[var(--mist)]">Blinks UI</span>
          </h1>
          <p className="home-enter home-enter-delay-1 max-w-md text-base leading-relaxed text-[var(--fog)] sm:text-lg">
            Agents initiate. Humans approve. This host only renders Blinks and
            builds unsigned Squads vote / execute transactions.
          </p>
        </header>

        <section className="home-enter home-enter-delay-2 space-y-4 border-t border-[var(--line)] pt-8">
          <h2
            className="text-sm font-medium tracking-wide text-[var(--mist)]"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            Surfaces
          </h2>
          <ul className="space-y-3 text-sm leading-relaxed text-[var(--fog)]">
            <li className="flex gap-3">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--signal)]"
                aria-hidden
              />
              <span>
                <code className="text-[var(--ember)]">
                  /vote?proposal=&amp;transaction=
                </code>
                <span className="text-[var(--fog)]">
                  {" "}
                  — Dialect Blink for Approve / Reject / Execute
                </span>
              </span>
            </li>
            <li className="flex gap-3">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ember)]"
                aria-hidden
              />
              <span>
                <code className="text-[var(--ember)]">/api/pay/execute</code>
                <span className="text-[var(--fog)]">
                  {" "}
                  — Solana Pay request for Execute-only QR
                </span>
              </span>
            </li>
            <li className="flex gap-3">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--signal)]"
                aria-hidden
              />
              <span>
                <code className="text-[var(--ember)]">
                  /api/qr?kind=vote|execute
                </code>
                <span className="text-[var(--fog)]">
                  {" "}
                  — PNG for Telegram (Phantom UL /{" "}
                  <code className="text-[var(--mist)]">solana:</code> pay)
                </span>
              </span>
            </li>
          </ul>
        </section>

        <section className="home-enter home-enter-delay-3 space-y-3 text-sm leading-relaxed text-[var(--fog)]">
          <h2
            className="text-sm font-medium tracking-wide text-[var(--mist)]"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            Self-host
          </h2>
          <p>
            Set{" "}
            <code className="rounded bg-[var(--panel)] px-1.5 py-0.5 text-[var(--mist)]">
              NEXT_PUBLIC_RPC_URL
            </code>
            ,{" "}
            <code className="rounded bg-[var(--panel)] px-1.5 py-0.5 text-[var(--mist)]">
              NEXT_PUBLIC_CLUSTER
            </code>{" "}
            (default{" "}
            <code className="text-[var(--signal)]">devnet</code>), and optionally{" "}
            <code className="rounded bg-[var(--panel)] px-1.5 py-0.5 text-[var(--mist)]">
              NEXT_PUBLIC_SITE_URL
            </code>
            . Point your agent&apos;s{" "}
            <code className="text-[var(--mist)]">blinks_base_url</code> here.
          </p>
          <p>
            Default host:{" "}
            <code className="text-[var(--ember)]">squads-blinks.vercel.app</code>
          </p>
          <p className="pt-2 text-[var(--fog)]/80">
            <Link
              href="https://github.com/tsmboa/squads-blinks-ui"
              className="text-[var(--mist)] underline decoration-[var(--line)] underline-offset-4 transition-colors hover:text-[var(--signal)] hover:decoration-[var(--signal)]"
            >
              README
            </Link>{" "}
            — Telegram button + QR contract
          </p>
        </section>
      </main>
    </div>
  );
}
