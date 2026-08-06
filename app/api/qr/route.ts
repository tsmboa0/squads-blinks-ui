import QRCode from "qrcode";
import { siteOrigin } from "@/lib/config";
import {
  executePayUrl,
  phantomBrowseUrl,
  solanaPayQrPayload,
  votePageUrl,
} from "@/lib/wallet-links";

export const runtime = "nodejs";

/**
 * GET /api/qr?kind=vote|execute&proposal=…&transaction=…
 *
 * - vote → PNG of Phantom browse UL to /vote (Approve/Reject Blink)
 * - execute → PNG of solana:<pay execute url>
 */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const kind = url.searchParams.get("kind") ?? "vote";
    const proposal = url.searchParams.get("proposal");
    const transaction = url.searchParams.get("transaction");

    if (!proposal || !transaction) {
      return Response.json(
        { error: "Missing proposal or transaction" },
        { status: 400 },
      );
    }
    if (kind !== "vote" && kind !== "execute") {
      return Response.json(
        { error: "kind must be vote or execute" },
        { status: 400 },
      );
    }

    const origin = siteOrigin(req.url);
    let payload: string;

    if (kind === "vote") {
      const voteUrl = votePageUrl(origin, proposal, transaction);
      payload = phantomBrowseUrl(voteUrl, origin);
    } else {
      const payUrl = executePayUrl(origin, proposal, transaction);
      payload = solanaPayQrPayload(payUrl);
    }

    const png = await QRCode.toBuffer(payload, {
      type: "png",
      width: 512,
      margin: 2,
      errorCorrectionLevel: "M",
    });

    return new Response(new Uint8Array(png), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=60",
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Internal error";
    return Response.json({ error: message }, { status: 500 });
  }
}
