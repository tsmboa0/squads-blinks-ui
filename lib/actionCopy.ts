import type { ProposalContext } from "./loadProposalContext";
import { hasPermission, Permission } from "./squads/permissions";

export function actionTitle(ctx: ProposalContext): string {
  // Human intent first — proposal index alone is not useful in chat / Blink cards.
  return ctx.summary.brief;
}

export function actionDescription(ctx: ProposalContext): string {
  const approvals = ctx.proposal.approved.length;
  const rejections = ctx.proposal.rejected.length;
  const threshold = ctx.multisig.threshold;
  // Squads reject cutoff: voters - threshold + 1 (status stays Active until then).
  const voters = ctx.multisig.members.filter((m) =>
    hasPermission(m.mask, Permission.Vote),
  ).length;
  const rejectCutoff = Math.max(1, voters - threshold + 1);
  // Dialect collapses single newlines; blank lines match their Blink docs.
  return [
    `Status · ${ctx.proposal.status.kind}`,
    `Approvals · ${approvals} / ${threshold}`,
    `Rejections · ${rejections} / ${rejectCutoff}`,
    `Multisig · ${ctx.proposal.multisig.toBase58()}`,
  ].join("\n\n");
}

export function iconUrl(origin: string): string {
  return `${origin}/blink-image.png`;
}
