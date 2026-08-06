import { PublicKey } from "@solana/web3.js";
import { VAULT_TRANSACTION_DISCRIMINATOR } from "../discriminators";
import {
  DecodeError,
  ensureDiscriminator,
  readBytes32,
  readU32,
  readU64,
  readU8,
  readVecU8,
  remainingIsZeroOrEmpty,
} from "./readers";

export type StoredCompiledInstruction = {
  programIdIndex: number;
  accountIndexes: number[];
  data: Buffer;
};

export type StoredAddressTableLookup = {
  accountKey: PublicKey;
  writableIndexes: number[];
  readonlyIndexes: number[];
};

export type StoredVaultTransactionMessage = {
  numSigners: number;
  numWritableSigners: number;
  numWritableNonSigners: number;
  accountKeys: PublicKey[];
  instructions: StoredCompiledInstruction[];
  addressTableLookups: StoredAddressTableLookup[];
};

export type VaultTransactionAccount = {
  multisig: PublicKey;
  creator: PublicKey;
  index: bigint;
  bump: number;
  vaultIndex: number;
  vaultBump: number;
  ephemeralSignerBumps: number[];
  message: StoredVaultTransactionMessage;
};

function decodeMessage(c: {
  buf: Buffer;
  offset: number;
}): StoredVaultTransactionMessage {
  const numSigners = readU8(c);
  const numWritableSigners = readU8(c);
  const numWritableNonSigners = readU8(c);

  const keysLen = readU32(c);
  const accountKeys: PublicKey[] = [];
  for (let i = 0; i < keysLen; i++) {
    accountKeys.push(new PublicKey(readBytes32(c)));
  }

  const ixLen = readU32(c);
  const instructions: StoredCompiledInstruction[] = [];
  for (let i = 0; i < ixLen; i++) {
    const programIdIndex = readU8(c);
    const accountIndexes = [...readVecU8(c)];
    const data = readVecU8(c);
    instructions.push({ programIdIndex, accountIndexes, data });
  }

  const altLen = readU32(c);
  const addressTableLookups: StoredAddressTableLookup[] = [];
  for (let i = 0; i < altLen; i++) {
    const accountKey = new PublicKey(readBytes32(c));
    const writableIndexes = [...readVecU8(c)];
    const readonlyIndexes = [...readVecU8(c)];
    addressTableLookups.push({
      accountKey,
      writableIndexes,
      readonlyIndexes,
    });
  }

  return {
    numSigners,
    numWritableSigners,
    numWritableNonSigners,
    accountKeys,
    instructions,
    addressTableLookups,
  };
}

export function decodeVaultTransaction(data: Buffer): VaultTransactionAccount {
  const c = ensureDiscriminator(data, VAULT_TRANSACTION_DISCRIMINATOR);
  const multisig = new PublicKey(readBytes32(c));
  const creator = new PublicKey(readBytes32(c));
  const index = readU64(c);
  const bump = readU8(c);
  const vaultIndex = readU8(c);
  const vaultBump = readU8(c);
  const ephemeralSignerBumps = [...readVecU8(c)];
  const message = decodeMessage(c);
  if (!remainingIsZeroOrEmpty(c)) {
    throw new DecodeError("trailing non-zero bytes after VaultTransaction");
  }
  return {
    multisig,
    creator,
    index,
    bump,
    vaultIndex,
    vaultBump,
    ephemeralSignerBumps,
    message,
  };
}

export function isStaticWritableIndex(
  message: StoredVaultTransactionMessage,
  index: number,
): boolean {
  const { numSigners, numWritableSigners, numWritableNonSigners, accountKeys } =
    message;
  if (index >= accountKeys.length) return false;
  if (index < numWritableSigners) return true;
  if (index >= numSigners) {
    return index - numSigners < numWritableNonSigners;
  }
  return false;
}

export function isSignerIndex(
  message: StoredVaultTransactionMessage,
  index: number,
): boolean {
  return index < message.numSigners;
}
