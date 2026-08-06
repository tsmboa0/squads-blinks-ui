import { PublicKey, SystemProgram } from "@solana/web3.js";
import type { StoredVaultTransactionMessage } from "./decode/vaultTransaction";

const TOKEN_PROGRAM = new PublicKey(
  "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
);
const TOKEN_2022_PROGRAM = new PublicKey(
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
);

export type IntentSummary = {
  kind: "native_transfer" | "spl_transfer" | "unknown";
  brief: string;
  amount?: bigint;
  destination?: string;
  mint?: string;
};

/** Best-effort human summary from vault message (fail closed to unknown). */
export function summarizeVaultMessage(
  message: StoredVaultTransactionMessage,
): IntentSummary {
  try {
    if (message.instructions.length === 1) {
      const ix = message.instructions[0];
      const program = message.accountKeys[ix.programIdIndex];
      if (!program) {
        return { kind: "unknown", brief: "Unknown vault transaction" };
      }

      if (program.equals(SystemProgram.programId) && ix.data[0] === 2) {
        // SystemProgram transfer: u32 ix + u64 lamports
        if (ix.data.length >= 12 && ix.accountIndexes.length >= 2) {
          const lamports = ix.data.readBigUInt64LE(4);
          const to = message.accountKeys[ix.accountIndexes[1]];
          if (to) {
            const sol = Number(lamports) / 1e9;
            return {
              kind: "native_transfer",
              brief: `Send ${formatAmount(sol)} SOL to ${shortPk(to)}`,
              amount: lamports,
              destination: to.toBase58(),
            };
          }
        }
      }

      if (
        (program.equals(TOKEN_PROGRAM) || program.equals(TOKEN_2022_PROGRAM)) &&
        ix.data[0] === 12
      ) {
        // TransferChecked: amount u64 @1, decimals u8 @9
        if (ix.data.length >= 10 && ix.accountIndexes.length >= 3) {
          const amount = ix.data.readBigUInt64LE(1);
          const decimals = ix.data[9];
          const mint = message.accountKeys[ix.accountIndexes[1]];
          const dest = message.accountKeys[ix.accountIndexes[2]];
          if (mint && dest) {
            const ui = Number(amount) / 10 ** decimals;
            return {
              kind: "spl_transfer",
              brief: `Send ${formatAmount(ui)} tokens (${shortPk(mint)}) to ${shortPk(dest)}`,
              amount,
              destination: dest.toBase58(),
              mint: mint.toBase58(),
            };
          }
        }
      }
    }
  } catch {
    // fall through
  }
  return { kind: "unknown", brief: "Unknown vault transaction" };
}

function shortPk(pk: PublicKey): string {
  const s = pk.toBase58();
  return `${s.slice(0, 4)}…${s.slice(-4)}`;
}

function formatAmount(n: number): string {
  if (!Number.isFinite(n)) return "?";
  if (n >= 1) return n.toLocaleString(undefined, { maximumFractionDigits: 6 });
  return n.toPrecision(6).replace(/\.?0+$/, "");
}
