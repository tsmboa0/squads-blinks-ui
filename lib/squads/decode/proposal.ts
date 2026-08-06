import { PublicKey } from "@solana/web3.js";
import { PROPOSAL_DISCRIMINATOR } from "../discriminators";
import {
  DecodeError,
  ensureDiscriminator,
  readBytes32,
  readI64,
  readU32,
  readU64,
  readU8,
  remainingIsZeroOrEmpty,
} from "./readers";

export type ProposalStatusKind =
  | "Draft"
  | "Active"
  | "Rejected"
  | "Approved"
  | "Executing"
  | "Executed"
  | "Cancelled";

export type ProposalStatus = {
  kind: ProposalStatusKind;
  timestamp: number | null;
};

export type ProposalAccount = {
  multisig: PublicKey;
  transactionIndex: bigint;
  status: ProposalStatus;
  bump: number;
  approved: PublicKey[];
  rejected: PublicKey[];
  cancelled: PublicKey[];
};

function decodeStatus(c: {
  buf: Buffer;
  offset: number;
}): ProposalStatus {
  const tag = readU8(c);
  switch (tag) {
    case 0:
      return { kind: "Draft", timestamp: Number(readI64(c)) };
    case 1:
      return { kind: "Active", timestamp: Number(readI64(c)) };
    case 2:
      return { kind: "Rejected", timestamp: Number(readI64(c)) };
    case 3:
      return { kind: "Approved", timestamp: Number(readI64(c)) };
    case 4:
      return { kind: "Executing", timestamp: null };
    case 5:
      return { kind: "Executed", timestamp: Number(readI64(c)) };
    case 6:
      return { kind: "Cancelled", timestamp: Number(readI64(c)) };
    default:
      throw new DecodeError("unknown ProposalStatus variant");
  }
}

function readVecPubkey(c: { buf: Buffer; offset: number }): PublicKey[] {
  const len = readU32(c);
  const out: PublicKey[] = [];
  for (let i = 0; i < len; i++) {
    out.push(new PublicKey(readBytes32(c)));
  }
  return out;
}

export function decodeProposal(data: Buffer): ProposalAccount {
  const c = ensureDiscriminator(data, PROPOSAL_DISCRIMINATOR);
  const multisig = new PublicKey(readBytes32(c));
  const transactionIndex = readU64(c);
  const status = decodeStatus(c);
  const bump = readU8(c);
  const approved = readVecPubkey(c);
  const rejected = readVecPubkey(c);
  const cancelled = readVecPubkey(c);
  if (!remainingIsZeroOrEmpty(c)) {
    throw new DecodeError("trailing non-zero bytes after Proposal");
  }
  return {
    multisig,
    transactionIndex,
    status,
    bump,
    approved,
    rejected,
    cancelled,
  };
}

export function isVotable(status: ProposalStatus): boolean {
  return status.kind === "Active" || status.kind === "Draft";
}

export function isApproved(status: ProposalStatus): boolean {
  return status.kind === "Approved";
}

export function isTerminal(status: ProposalStatus): boolean {
  return (
    status.kind === "Executed" ||
    status.kind === "Rejected" ||
    status.kind === "Cancelled"
  );
}
