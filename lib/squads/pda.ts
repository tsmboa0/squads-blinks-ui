import { PublicKey } from "@solana/web3.js";
import { PROGRAM_ID } from "./ids";
import {
  SEED_EPHEMERAL_SIGNER,
  SEED_PREFIX,
  SEED_TRANSACTION,
  SEED_VAULT,
} from "./seeds";

function pid(programId?: PublicKey): PublicKey {
  return programId ?? PROGRAM_ID;
}

export function getVaultPda(
  multisigPda: PublicKey,
  vaultIndex: number,
  programId?: PublicKey,
): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [
      SEED_PREFIX,
      multisigPda.toBuffer(),
      SEED_VAULT,
      Buffer.from([vaultIndex & 0xff]),
    ],
    pid(programId),
  );
}

export function getEphemeralSignerPda(
  transactionPda: PublicKey,
  ephemeralSignerIndex: number,
  programId?: PublicKey,
): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [
      SEED_PREFIX,
      transactionPda.toBuffer(),
      SEED_EPHEMERAL_SIGNER,
      Buffer.from([ephemeralSignerIndex & 0xff]),
    ],
    pid(programId),
  );
}

export function getTransactionPda(
  multisigPda: PublicKey,
  transactionIndex: bigint,
  programId?: PublicKey,
): [PublicKey, number] {
  const indexBuf = Buffer.alloc(8);
  indexBuf.writeBigUInt64LE(transactionIndex);
  return PublicKey.findProgramAddressSync(
    [SEED_PREFIX, multisigPda.toBuffer(), SEED_TRANSACTION, indexBuf],
    pid(programId),
  );
}
