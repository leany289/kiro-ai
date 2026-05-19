import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

/**
 * AES-256-GCM with random IV per backup. The key comes from BACKUP_ENCRYPTION_KEY,
 * normalized to 32 bytes via SHA-256 so any reasonable input produces a valid key.
 */
export interface EncryptedBlob {
  iv: Buffer;
  authTag: Buffer;
  ciphertext: Buffer;
}

const ALG = "aes-256-gcm";

export function deriveKey(secret: string): Buffer {
  return createHash("sha256").update(secret).digest();
}

export function encrypt(plain: Buffer, secret: string): EncryptedBlob {
  const iv = randomBytes(12);
  const key = deriveKey(secret);
  const cipher = createCipheriv(ALG, key, iv);
  const ciphertext = Buffer.concat([cipher.update(plain), cipher.final()]);
  return { iv, authTag: cipher.getAuthTag(), ciphertext };
}

export function pack(blob: EncryptedBlob): Buffer {
  // [12 IV][16 TAG][N CIPHER]
  return Buffer.concat([blob.iv, blob.authTag, blob.ciphertext]);
}

export function decrypt(buf: Buffer, secret: string): Buffer {
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const ciphertext = buf.subarray(28);
  const key = deriveKey(secret);
  const decipher = createDecipheriv(ALG, key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

export function sha256(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}
