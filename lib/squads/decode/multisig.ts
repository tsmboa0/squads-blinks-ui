import { PublicKey } from "@solana/web3.js";
import { MULTISIG_DISCRIMINATOR } from "../discriminators";
import type { Member } from "../permissions";
import {
  DecodeError,
  ensureDiscriminator,
  readBytes32,
  readOptionPubkey,
  readU16,
  readU32,
  readU64,
  readU8,
  remainingIsZeroOrEmpty,
} from "./readers";

export type MultisigAccount = {
  createKey: PublicKey;
  configAuthority: PublicKey;
  threshold: number;
  timeLock: number;
  transactionIndex: bigint;
  staleTransactionIndex: bigint;
  rentCollector: PublicKey | null;
  bump: number;
  members: Member[];
};

export function decodeMultisig(data: Buffer): MultisigAccount {
  const c = ensureDiscriminator(data, MULTISIG_DISCRIMINATOR);
  const createKey = new PublicKey(readBytes32(c));
  const configAuthority = new PublicKey(readBytes32(c));
  const threshold = readU16(c);
  const timeLock = readU32(c);
  const transactionIndex = readU64(c);
  const staleTransactionIndex = readU64(c);
  const rentRaw = readOptionPubkey(c);
  const rentCollector = rentRaw ? new PublicKey(rentRaw) : null;
  const bump = readU8(c);
  const membersLen = readU32(c);
  const members: Member[] = [];
  for (let i = 0; i < membersLen; i++) {
    const key = new PublicKey(readBytes32(c));
    const mask = readU8(c);
    members.push({ key, mask });
  }
  if (!remainingIsZeroOrEmpty(c)) {
    throw new DecodeError("trailing non-zero bytes after Multisig");
  }
  return {
    createKey,
    configAuthority,
    threshold,
    timeLock,
    transactionIndex,
    staleTransactionIndex,
    rentCollector,
    bump,
    members,
  };
}
