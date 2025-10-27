import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;
const SALT_LENGTH = 64;
const TAG_LENGTH = 16;
const TAG_POSITION = SALT_LENGTH + IV_LENGTH;
const ENCRYPTED_POSITION = TAG_POSITION + TAG_LENGTH;

/**
 * Derives a key from a password using PBKDF2
 */
function getKeyFromPassword(password, salt) {
  return crypto.pbkdf2Sync(password, salt, 100000, 32, "sha512");
}

/**
 * Encrypts data using AES-256-GCM
 */
export function encrypt(text, password = null) {
  const encryptionKey = password || process.env.ENCRYPTION_SECRET;
  
  if (!encryptionKey) {
    throw new Error("Encryption key is required");
  }

  // Generate random salt and IV
  const salt = crypto.randomBytes(SALT_LENGTH);
  const iv = crypto.randomBytes(IV_LENGTH);

  // Derive key from password
  const key = getKeyFromPassword(encryptionKey, salt);

  // Create cipher
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  // Encrypt
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");

  // Get authentication tag
  const tag = cipher.getAuthTag();

  // Combine salt + iv + tag + encrypted data
  const result = Buffer.concat([
    salt,
    iv,
    tag,
    Buffer.from(encrypted, "hex"),
  ]).toString("base64");

  return result;
}

/**
 * Decrypts data using AES-256-GCM
 */
export function decrypt(encryptedData, password = null) {
  const encryptionKey = password || process.env.ENCRYPTION_SECRET;
  
  if (!encryptionKey) {
    throw new Error("Encryption key is required");
  }

  try {
    // Convert from base64
    const data = Buffer.from(encryptedData, "base64");

    // Extract components
    const salt = data.subarray(0, SALT_LENGTH);
    const iv = data.subarray(SALT_LENGTH, TAG_POSITION);
    const tag = data.subarray(TAG_POSITION, ENCRYPTED_POSITION);
    const encrypted = data.subarray(ENCRYPTED_POSITION);

    // Derive key from password
    const key = getKeyFromPassword(encryptionKey, salt);

    // Create decipher
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(tag);

    // Decrypt
    let decrypted = decipher.update(encrypted, null, "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  } catch (error) {
    throw new Error("Decryption failed: " + error.message);
  }
}

/**
 * Hash sensitive data (one-way)
 */
export function hash(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

/**
 * Generate a checksum for data integrity verification
 */
export function generateChecksum(data) {
  return crypto.createHash("sha256").update(JSON.stringify(data)).digest("hex");
}

/**
 * Verify data integrity using checksum
 */
export function verifyChecksum(data, checksum) {
  const calculatedChecksum = generateChecksum(data);
  return calculatedChecksum === checksum;
}

/**
 * Generate a random encryption key
 */
export function generateEncryptionKey() {
  return crypto.randomBytes(32).toString("hex");
}
