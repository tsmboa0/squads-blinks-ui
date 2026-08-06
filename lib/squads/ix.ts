import {
  AccountMeta,
  PublicKey,
  TransactionInstruction,
} from "@solana/web3.js";
import {
  PROPOSAL_APPROVE,
  PROPOSAL_REJECT,
  VAULT_TRANSACTION_EXECUTE,
} from "./discriminators";
import { PROGRAM_ID } from "./ids";

function writeOptionString(value: string | null | undefined): Buffer {
  if (!value) {
    return Buffer.from([0]);
  }
  const bytes = Buffer.from(value, "utf8");
  const out = Buffer.alloc(1 + 4 + bytes.length);
  out[0] = 1;
  out.writeUInt32LE(bytes.length, 1);
  bytes.copy(out, 5);
  return out;
}

function proposalVoteIx(
  discriminator: Buffer,
  multisig: PublicKey,
  member: PublicKey,
  proposal: PublicKey,
  memo?: string | null,
  programId: PublicKey = PROGRAM_ID,
): TransactionInstruction {
  const data = Buffer.concat([discriminator, writeOptionString(memo)]);
  return new TransactionInstruction({
    programId,
    keys: [
      { pubkey: multisig, isSigner: false, isWritable: false },
      { pubkey: member, isSigner: true, isWritable: true },
      { pubkey: proposal, isSigner: false, isWritable: true },
    ],
    data,
  });
}

export function proposalApproveIx(
  multisig: PublicKey,
  member: PublicKey,
  proposal: PublicKey,
  memo?: string | null,
  programId?: PublicKey,
): TransactionInstruction {
  return proposalVoteIx(
    PROPOSAL_APPROVE,
    multisig,
    member,
    proposal,
    memo,
    programId,
  );
}

export function proposalRejectIx(
  multisig: PublicKey,
  member: PublicKey,
  proposal: PublicKey,
  memo?: string | null,
  programId?: PublicKey,
): TransactionInstruction {
  return proposalVoteIx(
    PROPOSAL_REJECT,
    multisig,
    member,
    proposal,
    memo,
    programId,
  );
}

export function vaultTransactionExecuteIx(
  multisig: PublicKey,
  proposal: PublicKey,
  transaction: PublicKey,
  member: PublicKey,
  remainingAccounts: AccountMeta[],
  programId: PublicKey = PROGRAM_ID,
): TransactionInstruction {
  return new TransactionInstruction({
    programId,
    keys: [
      { pubkey: multisig, isSigner: false, isWritable: false },
      { pubkey: proposal, isSigner: false, isWritable: true },
      { pubkey: transaction, isSigner: false, isWritable: false },
      { pubkey: member, isSigner: true, isWritable: false },
      ...remainingAccounts,
    ],
    data: Buffer.from(VAULT_TRANSACTION_EXECUTE),
  });
}
