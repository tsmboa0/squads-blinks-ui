import { PublicKey } from "@solana/web3.js";

/** Default cluster for bounty work. */
export const CLUSTER = "devnet";

/** Squads v4 program id (mainnet-beta and devnet). */
export const PROGRAM_ID_STR =
  "SQDS4ep65T869zMMBKyuUq6aD6EgTu8psMjkvj52pCf";

export const PROGRAM_ID = new PublicKey(PROGRAM_ID_STR);

export const SYSTEM_PROGRAM_ID = new PublicKey(
  "11111111111111111111111111111111",
);
