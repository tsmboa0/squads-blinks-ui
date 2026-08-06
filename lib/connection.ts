import { Connection } from "@solana/web3.js";
import { rpcUrl } from "./config";

export function getConnection(): Connection {
  return new Connection(rpcUrl(), "confirmed");
}
