export class DecodeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DecodeError";
  }
}

export type Cursor = { buf: Buffer; offset: number };

export function ensureDiscriminator(data: Buffer, expected: Buffer): Cursor {
  if (data.length < 8) {
    throw new DecodeError("account data shorter than discriminator");
  }
  if (!data.subarray(0, 8).equals(expected)) {
    throw new DecodeError("account discriminator mismatch");
  }
  return { buf: data, offset: 8 };
}

export function readU8(c: Cursor): number {
  if (c.offset >= c.buf.length) throw new DecodeError("u8 truncated");
  return c.buf[c.offset++];
}

export function readU16(c: Cursor): number {
  if (c.offset + 2 > c.buf.length) throw new DecodeError("u16 truncated");
  const v = c.buf.readUInt16LE(c.offset);
  c.offset += 2;
  return v;
}

export function readU32(c: Cursor): number {
  if (c.offset + 4 > c.buf.length) throw new DecodeError("u32 truncated");
  const v = c.buf.readUInt32LE(c.offset);
  c.offset += 4;
  return v;
}

export function readU64(c: Cursor): bigint {
  if (c.offset + 8 > c.buf.length) throw new DecodeError("u64 truncated");
  const v = c.buf.readBigUInt64LE(c.offset);
  c.offset += 8;
  return v;
}

export function readI64(c: Cursor): bigint {
  if (c.offset + 8 > c.buf.length) throw new DecodeError("i64 truncated");
  const v = c.buf.readBigInt64LE(c.offset);
  c.offset += 8;
  return v;
}

export function readBytes32(c: Cursor): Buffer {
  if (c.offset + 32 > c.buf.length) throw new DecodeError("pubkey truncated");
  const out = c.buf.subarray(c.offset, c.offset + 32);
  c.offset += 32;
  return Buffer.from(out);
}

export function readOptionPubkey(c: Cursor): Buffer | null {
  const tag = readU8(c);
  if (tag === 0) return null;
  if (tag === 1) return readBytes32(c);
  throw new DecodeError("invalid Option<Pubkey> discriminant");
}

export function readVecU8(c: Cursor): Buffer {
  const len = readU32(c);
  if (c.offset + len > c.buf.length) throw new DecodeError("Vec<u8> truncated");
  const out = c.buf.subarray(c.offset, c.offset + len);
  c.offset += len;
  return Buffer.from(out);
}

export function remainingIsZeroOrEmpty(c: Cursor): boolean {
  if (c.offset >= c.buf.length) return true;
  for (let i = c.offset; i < c.buf.length; i++) {
    if (c.buf[i] !== 0) return false;
  }
  return true;
}
