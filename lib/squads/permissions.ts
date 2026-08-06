import { PublicKey } from "@solana/web3.js";

export enum Permission {
  Initiate = 1 << 0,
  Vote = 1 << 1,
  Execute = 1 << 2,
}

export type Member = {
  key: PublicKey;
  mask: number;
};

export function hasPermission(mask: number, permission: Permission): boolean {
  return (mask & permission) !== 0;
}

export function memberHasPermission(
  members: Member[],
  key: PublicKey,
  permission: Permission,
): boolean {
  return members.some(
    (m) => m.key.equals(key) && hasPermission(m.mask, permission),
  );
}
