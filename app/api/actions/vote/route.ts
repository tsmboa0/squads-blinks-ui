import {
  type ActionGetResponse,
  type ActionPostRequest,
  type ActionPostResponse,
  type CompletedAction,
  type LinkedAction,
} from "@solana/actions";
import { PublicKey } from "@solana/web3.js";
import { actionHeaders } from "@/lib/actionHeaders";
import { actionDescription, actionTitle, iconUrl } from "@/lib/actionCopy";
import {
  buildIntentTransaction,
  txToBase64,
  type Intent,
} from "@/lib/buildTransaction";
import { siteOrigin } from "@/lib/config";
import { loadProposalContext, type ProposalContext } from "@/lib/loadProposalContext";
import {
  isApproved,
  isTerminal,
  isVotable,
} from "@/lib/squads/decode/proposal";

export const runtime = "nodejs";

const headers = actionHeaders();

export const OPTIONS = async () => new Response(null, { headers });

function buildActionPayload(
  origin: string,
  proposal: string,
  transaction: string,
  ctx: ProposalContext,
): ActionGetResponse | CompletedAction {
  const icon = iconUrl(origin);
  const title = actionTitle(ctx);
  const description = actionDescription(ctx);
  const base = `/api/actions/vote?proposal=${encodeURIComponent(proposal)}&transaction=${encodeURIComponent(transaction)}`;

  if (isTerminal(ctx.proposal.status)) {
    return {
      type: "completed",
      icon,
      title,
      label: ctx.proposal.status.kind,
      description,
    };
  }

  const actions: LinkedAction[] = [];

  if (isVotable(ctx.proposal.status)) {
    actions.push(
      {
        type: "transaction",
        href: `${base}&intent=approve`,
        label: "Approve",
      },
      {
        type: "transaction",
        href: `${base}&intent=reject`,
        label: "Reject",
      },
    );
  }

  if (isApproved(ctx.proposal.status)) {
    actions.push({
      type: "transaction",
      href: `${base}&intent=execute`,
      label: "Execute",
    });
  }

  if (actions.length === 0) {
    return {
      type: "completed",
      icon,
      title,
      label: ctx.proposal.status.kind,
      description,
    };
  }

  return {
    type: "action",
    icon,
    label: "Squads",
    title,
    description,
    links: { actions },
  };
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const proposal = url.searchParams.get("proposal");
    const transaction = url.searchParams.get("transaction");
    if (!proposal || !transaction) {
      return Response.json(
        { error: "Missing proposal or transaction query param" },
        { status: 400, headers },
      );
    }

    const origin = siteOrigin(req.url);
    const ctx = await loadProposalContext(proposal, transaction);
    return Response.json(
      buildActionPayload(origin, proposal, transaction, ctx),
      { status: 200, headers },
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : "Internal error";
    return Response.json({ error: message }, { status: 500, headers });
  }
}

export async function POST(req: Request) {
  try {
    const url = new URL(req.url);
    const proposal = url.searchParams.get("proposal");
    const transaction = url.searchParams.get("transaction");
    const strategy = url.searchParams.get("strategy");
    const intentRaw = url.searchParams.get("intent");

    if (!proposal || !transaction) {
      return Response.json(
        { error: "Missing proposal or transaction query param" },
        { status: 400, headers },
      );
    }

    const origin = siteOrigin(req.url);

    // Post-confirm refresh: return updated Blink metadata (no new tx).
    if (strategy === "refresh" || !intentRaw) {
      const ctx = await loadProposalContext(proposal, transaction);
      return Response.json(
        buildActionPayload(origin, proposal, transaction, ctx),
        { status: 200, headers },
      );
    }

    const intent = intentRaw as Intent;
    if (!["approve", "reject", "execute"].includes(intent)) {
      return Response.json({ error: "Invalid intent" }, { status: 400, headers });
    }

    const body = (await req.json()) as ActionPostRequest;
    const account = new PublicKey(body.account);
    const ctx = await loadProposalContext(proposal, transaction);
    const tx = await buildIntentTransaction(ctx, intent, account);

    const refreshHref = `${origin}/api/actions/vote?proposal=${encodeURIComponent(proposal)}&transaction=${encodeURIComponent(transaction)}&strategy=refresh`;

    const response: ActionPostResponse = {
      type: "transaction",
      transaction: txToBase64(tx),
      links:
        intent === "execute"
          ? undefined
          : {
              next: {
                type: "post",
                href: refreshHref,
              },
            },
    };

    return Response.json(response, { status: 200, headers });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Internal error";
    return Response.json({ error: message }, { status: 500, headers });
  }
}
