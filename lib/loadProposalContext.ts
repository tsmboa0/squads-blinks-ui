import { PublicKey } from "@solana/web3.js";
import { getConnection } from "./connection";
import { decodeMultisig, type MultisigAccount } from "./squads/decode/multisig";
import {
  decodeProposal,
  type ProposalAccount,
} from "./squads/decode/proposal";
import {
  decodeVaultTransaction,
  type VaultTransactionAccount,
} from "./squads/decode/vaultTransaction";
import { getVaultPda } from "./squads/pda";
import { summarizeVaultMessage, type IntentSummary } from "./squads/summarize";

export type ProposalContext = {
  proposalPda: PublicKey;
  transactionPda: PublicKey;
  proposal: ProposalAccount;
  multisig: MultisigAccount;
  vaultTx: VaultTransactionAccount;
  vaultPda: PublicKey;
  summary: IntentSummary;
};

export async function loadProposalContext(
  proposalStr: string,
  transactionStr: string,
): Promise<ProposalContext> {
  const proposalPda = new PublicKey(proposalStr);
  const transactionPda = new PublicKey(transactionStr);
  const connection = getConnection();

  const [proposalInfo, txInfo] = await Promise.all([
    connection.getAccountInfo(proposalPda, "confirmed"),
    connection.getAccountInfo(transactionPda, "confirmed"),
  ]);

  if (!proposalInfo?.data) {
    throw new Error(`Proposal account not found: ${proposalStr}`);
  }
  if (!txInfo?.data) {
    throw new Error(`Vault transaction account not found: ${transactionStr}`);
  }

  const proposal = decodeProposal(Buffer.from(proposalInfo.data));
  const vaultTx = decodeVaultTransaction(Buffer.from(txInfo.data));

  if (!proposal.multisig.equals(vaultTx.multisig)) {
    throw new Error("Proposal and vault transaction multisig mismatch");
  }
  if (proposal.transactionIndex !== vaultTx.index) {
    throw new Error("Proposal and vault transaction index mismatch");
  }

  const multisigInfo = await connection.getAccountInfo(
    proposal.multisig,
    "confirmed",
  );
  if (!multisigInfo?.data) {
    throw new Error(`Multisig account not found: ${proposal.multisig.toBase58()}`);
  }
  const multisig = decodeMultisig(Buffer.from(multisigInfo.data));
  const [vaultPda] = getVaultPda(proposal.multisig, vaultTx.vaultIndex);
  const summary = summarizeVaultMessage(vaultTx.message);

  return {
    proposalPda,
    transactionPda,
    proposal,
    multisig,
    vaultTx,
    vaultPda,
    summary,
  };
}
