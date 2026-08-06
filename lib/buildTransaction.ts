import {
  PublicKey,
  TransactionMessage,
  VersionedTransaction,
} from "@solana/web3.js";
import { getConnection } from "./connection";
import { accountsForTransactionExecute } from "./squads/executeAccounts";
import {
  proposalApproveIx,
  proposalRejectIx,
  vaultTransactionExecuteIx,
} from "./squads/ix";
import { getVaultPda } from "./squads/pda";
import { memberHasPermission, Permission } from "./squads/permissions";
import type { ProposalContext } from "./loadProposalContext";
import {
  isApproved,
  isVotable,
} from "./squads/decode/proposal";

export type Intent = "approve" | "reject" | "execute";

export async function buildIntentTransaction(
  ctx: ProposalContext,
  intent: Intent,
  account: PublicKey,
): Promise<VersionedTransaction> {
  const connection = getConnection();
  const member = account;

  if (intent === "approve" || intent === "reject") {
    if (!isVotable(ctx.proposal.status)) {
      throw new Error(`Proposal is not votable (${ctx.proposal.status.kind})`);
    }
    if (!memberHasPermission(ctx.multisig.members, member, Permission.Vote)) {
      throw new Error("Signer is not a Vote member of this multisig");
    }
    const ix =
      intent === "approve"
        ? proposalApproveIx(ctx.proposal.multisig, member, ctx.proposalPda)
        : proposalRejectIx(ctx.proposal.multisig, member, ctx.proposalPda);

    const { blockhash } = await connection.getLatestBlockhash("confirmed");
    const message = new TransactionMessage({
      payerKey: member,
      recentBlockhash: blockhash,
      instructions: [ix],
    }).compileToV0Message();
    return new VersionedTransaction(message);
  }

  // execute
  if (!isApproved(ctx.proposal.status)) {
    throw new Error(`Proposal is not approved (${ctx.proposal.status.kind})`);
  }
  if (!memberHasPermission(ctx.multisig.members, member, Permission.Execute)) {
    throw new Error("Signer is not an Execute member of this multisig");
  }

  const [vaultPda] = getVaultPda(
    ctx.proposal.multisig,
    ctx.vaultTx.vaultIndex,
  );
  const { accountMetas, lookupTableAccounts } =
    await accountsForTransactionExecute({
      connection,
      message: ctx.vaultTx.message,
      ephemeralSignerBumps: ctx.vaultTx.ephemeralSignerBumps,
      vaultPda,
      transactionPda: ctx.transactionPda,
    });

  const ix = vaultTransactionExecuteIx(
    ctx.proposal.multisig,
    ctx.proposalPda,
    ctx.transactionPda,
    member,
    accountMetas,
  );

  const { blockhash } = await connection.getLatestBlockhash("confirmed");
  const message = new TransactionMessage({
    payerKey: member,
    recentBlockhash: blockhash,
    instructions: [ix],
  }).compileToV0Message(lookupTableAccounts);
  return new VersionedTransaction(message);
}

export function txToBase64(tx: VersionedTransaction): string {
  return Buffer.from(tx.serialize()).toString("base64");
}
