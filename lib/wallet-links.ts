/** Build Phantom browse universal link (https — Telegram-safe). */
export function phantomBrowseUrl(targetUrl: string, refUrl: string): string {
  return `https://phantom.app/ul/browse/${encodeURIComponent(targetUrl)}?ref=${encodeURIComponent(refUrl)}`;
}

/** Build Solflare browse universal link (https — Telegram-safe). */
export function solflareBrowseUrl(targetUrl: string, refUrl: string): string {
  return `https://solflare.com/ul/v1/browse/${encodeURIComponent(targetUrl)}?ref=${encodeURIComponent(refUrl)}`;
}

export function votePageUrl(
  origin: string,
  proposal: string,
  transaction: string,
): string {
  const u = new URL("/vote", origin);
  u.searchParams.set("proposal", proposal);
  u.searchParams.set("transaction", transaction);
  return u.toString();
}

export function executePayUrl(
  origin: string,
  proposal: string,
  transaction: string,
): string {
  const u = new URL("/api/pay/execute", origin);
  u.searchParams.set("proposal", proposal);
  u.searchParams.set("transaction", transaction);
  return u.toString();
}

/** Solana Pay transaction-request QR payload. */
export function solanaPayQrPayload(httpsPayUrl: string): string {
  return `solana:${httpsPayUrl}`;
}
