import {
  AccountMeta,
  AddressLookupTableAccount,
  Connection,
  PublicKey,
} from "@solana/web3.js";
import { getEphemeralSignerPda } from "./pda";
import {
  isSignerIndex,
  isStaticWritableIndex,
  type StoredVaultTransactionMessage,
} from "./decode/vaultTransaction";
import { PROGRAM_ID } from "./ids";

/** Remaining accounts for `vault_transaction_execute` (matches Squads TS SDK). */
export async function accountsForTransactionExecute({
  connection,
  message,
  ephemeralSignerBumps,
  vaultPda,
  transactionPda,
  programId = PROGRAM_ID,
}: {
  connection: Connection;
  message: StoredVaultTransactionMessage;
  ephemeralSignerBumps: number[];
  vaultPda: PublicKey;
  transactionPda: PublicKey;
  programId?: PublicKey;
}): Promise<{
  accountMetas: AccountMeta[];
  lookupTableAccounts: AddressLookupTableAccount[];
}> {
  const ephemeralSignerPdas = ephemeralSignerBumps.map((_, i) =>
    getEphemeralSignerPda(transactionPda, i, programId)[0],
  );

  const addressLookupTableKeys = message.addressTableLookups.map(
    (l) => l.accountKey,
  );

  const addressLookupTableAccounts = new Map<
    string,
    AddressLookupTableAccount
  >();
  for (const key of addressLookupTableKeys) {
    const { value } = await connection.getAddressLookupTable(key);
    if (!value) {
      throw new Error(`Address lookup table account ${key.toBase58()} not found`);
    }
    addressLookupTableAccounts.set(key.toBase58(), value);
  }

  const accountMetas: AccountMeta[] = [];

  for (const key of addressLookupTableKeys) {
    accountMetas.push({
      pubkey: key,
      isSigner: false,
      isWritable: false,
    });
  }

  for (const [accountIndex, accountKey] of message.accountKeys.entries()) {
    accountMetas.push({
      pubkey: accountKey,
      isWritable: isStaticWritableIndex(message, accountIndex),
      isSigner:
        isSignerIndex(message, accountIndex) &&
        !accountKey.equals(vaultPda) &&
        !ephemeralSignerPdas.some((k) => accountKey.equals(k)),
    });
  }

  for (const lookup of message.addressTableLookups) {
    const table = addressLookupTableAccounts.get(lookup.accountKey.toBase58());
    if (!table) {
      throw new Error(
        `Address lookup table account ${lookup.accountKey.toBase58()} not found`,
      );
    }
    for (const accountIndex of lookup.writableIndexes) {
      const pubkey = table.state.addresses[accountIndex];
      if (!pubkey) {
        throw new Error(
          `ALT ${lookup.accountKey.toBase58()} missing index ${accountIndex}`,
        );
      }
      accountMetas.push({
        pubkey,
        isWritable: true,
        isSigner: false,
      });
    }
    for (const accountIndex of lookup.readonlyIndexes) {
      const pubkey = table.state.addresses[accountIndex];
      if (!pubkey) {
        throw new Error(
          `ALT ${lookup.accountKey.toBase58()} missing index ${accountIndex}`,
        );
      }
      accountMetas.push({
        pubkey,
        isWritable: false,
        isSigner: false,
      });
    }
  }

  return {
    accountMetas,
    lookupTableAccounts: [...addressLookupTableAccounts.values()],
  };
}
