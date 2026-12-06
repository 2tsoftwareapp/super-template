import { randomBytes, scrypt, scryptSync, timingSafeEqual } from "node:crypto";
const KEY_LENGTH = 64;
const SALT_BYTES = 16;
const PREFIX = "scrypt";

const scryptAsync = (password: string, salt: Buffer, keylen: number): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    scrypt(password, salt, keylen, (error, derivedKey) =>
      error ? reject(error) : resolve(derivedKey),
    );
  });

function parse(stored: string): { salt: Buffer; expected: Buffer } | null {
  const [scheme, saltHex, hashHex] = stored.split("$");

  if (scheme !== PREFIX || !saltHex || !hashHex) {
    return null;
  }

  return { salt: Buffer.from(saltHex, "hex"), expected: Buffer.from(hashHex, "hex") };
}

const matches = (derived: Buffer, expected: Buffer): boolean =>
  expected.length === derived.length && timingSafeEqual(expected, derived);

/** `scrypt$<salt-hex>$<hash-hex>` — no native dependency, no plaintext. */
export function hashPassword(password: string): string {
  const salt = randomBytes(SALT_BYTES);
  const hash = scryptSync(password, salt, KEY_LENGTH);

  return `${PREFIX}$${salt.toString("hex")}$${hash.toString("hex")}`;
}

/** Async variant for request paths: scrypt is CPU-bound and must not block the loop. */
export async function hashPasswordAsync(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES);
  const hash = await scryptAsync(password, salt, KEY_LENGTH);

  return `${PREFIX}$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parsed = parse(stored);

  if (!parsed) {
    return false;
  }

  const actual = scryptSync(password, parsed.salt, parsed.expected.length);

  return matches(actual, parsed.expected);
}

export async function verifyPasswordAsync(password: string, stored: string): Promise<boolean> {
  const parsed = parse(stored);

  if (!parsed) {
    return false;
  }

  const actual = await scryptAsync(password, parsed.salt, parsed.expected.length);

  return matches(actual, parsed.expected);
}
