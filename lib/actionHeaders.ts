import { ACTIONS_CORS_HEADERS, BLOCKCHAIN_IDS } from "@solana/actions";
import { cluster } from "./config";

export function actionHeaders(): Record<string, string> {
  const c = cluster();
  const blockchain =
    c === "mainnet-beta"
      ? BLOCKCHAIN_IDS.mainnet
      : c === "testnet"
        ? BLOCKCHAIN_IDS.testnet
        : BLOCKCHAIN_IDS.devnet;

  return {
    ...ACTIONS_CORS_HEADERS,
    "x-blockchain-ids": blockchain,
    "x-action-version": "2.4",
  };
}

/** Solana Pay / generic CORS for QR tx-request endpoints. */
export function payHeaders(): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
    "Access-Control-Allow-Headers":
      "Content-Type, Authorization, Content-Encoding, Accept-Encoding",
  };
}
