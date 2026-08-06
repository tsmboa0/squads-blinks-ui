import { PublicKey } from "@solana/web3.js";
import { actionDescription, actionTitle, iconUrl } from "@/lib/actionCopy";
import { payHeaders } from "@/lib/actionHeaders";
import { buildIntentTransaction, txToBase64 } from "@/lib/buildTransaction";
import { siteOrigin } from "@/lib/config";
import { loadProposalContext } from "@/lib/loadProposalContext";
import { isApproved } from "@/lib/squads/decode/proposal";

export const runtime = "nodejs";

const headers = payHeaders();

export const OPTIONS = async () => new Response(null, { headers });

/** Solana Pay transaction-request GET (execute only). */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const proposal = url.searchParams.get("proposal");
    const transaction = url.searchParams.get("transaction");
    if (!proposal || !transaction) {
      return Response.json(
        { error: "Missing proposal or transaction" },
        { status: 400, headers },
      );
    }

    const origin = siteOrigin(req.url);
    const ctx = await loadProposalContext(proposal, transaction);

    if (!isApproved(ctx.proposal.status)) {
      return Response.json(
        {
          error: `Proposal not ready to execute (status: ${ctx.proposal.status.kind})`,
        },
        { status: 400, headers },
      );
    }

    return Response.json(
      {
        label: "Squads Execute",
        icon: iconUrl(origin),
        title: actionTitle(ctx),
        description: actionDescription(ctx),
      },
      { status: 200, headers },
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : "Internal error";
    return Response.json({ error: message }, { status: 500, headers });
  }
}

/** Solana Pay transaction-request POST. */
export async function POST(req: Request) {
  try {
    const url = new URL(req.url);
    const proposal = url.searchParams.get("proposal");
    const transaction = url.searchParams.get("transaction");
    if (!proposal || !transaction) {
      return Response.json(
        { error: "Missing proposal or transaction" },
        { status: 400, headers },
      );
    }

    const body = (await req.json()) as { account: string };
    const account = new PublicKey(body.account);
    const ctx = await loadProposalContext(proposal, transaction);
    const tx = await buildIntentTransaction(ctx, "execute", account);

    return Response.json(
      {
        transaction: txToBase64(tx),
        message: actionTitle(ctx),
      },
      { status: 200, headers },
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : "Internal error";
    return Response.json({ error: message }, { status: 500, headers });
  }
}
