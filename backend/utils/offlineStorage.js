import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { encrypt, decrypt, hash, generateChecksum, verifyChecksum } from "./encryption.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Storage directory
const STORAGE_DIR = path.join(__dirname, "../data/offline_storage");

// Ensure storage directory exists
if (!fs.existsSync(STORAGE_DIR)) {
  fs.mkdirSync(STORAGE_DIR, { recursive: true });
}

/**
 * Store data offline with encryption
 */
export async function storeOffline(entityType, entityId, data, metadata = {}) {
  try {
    const timestamp = new Date().toISOString();
    const filename = `${entityType}_${entityId}_${Date.now()}.enc`;
    const filepath = path.join(STORAGE_DIR, filename);

    // Add metadata
    const record = {
      entityType,
      entityId,
      data,
      metadata: {
        ...metadata,
        timestamp,
        version: metadata.version || 1,
      },
      checksum: generateChecksum(data),
    };

    // Encrypt the entire record
    const encrypted = encrypt(JSON.stringify(record));

    // Write to file
    fs.writeFileSync(filepath, encrypted, "utf8");

    // Update index
    await updateIndex(entityType, entityId, {
      filename,
      filepath,
      timestamp,
      checksum: record.checksum,
    });

    return {
      success: true,
      filepath,
      checksum: record.checksum,
      timestamp,
    };
  } catch (error) {
    throw new Error(`Failed to store offline data: ${error.message}`);
  }
}

/**
 * Retrieve data from offline storage
 */
export async function retrieveOffline(entityType, entityId) {
  try {
    // Get from index
    const indexEntry = await getIndexEntry(entityType, entityId);
    
    if (!indexEntry) {
      return null;
    }

    // Read and decrypt
    const encrypted = fs.readFileSync(indexEntry.filepath, "utf8");
    const decrypted = JSON.parse(decrypt(encrypted));

    // Verify checksum
    if (!verifyChecksum(decrypted.data, decrypted.checksum)) {
      throw new Error("Data integrity check failed");
    }

    return decrypted.data;
  } catch (error) {
    throw new Error(`Failed to retrieve offline data: ${error.message}`);
  }
}

/**
 * Update index file
 */
async function updateIndex(entityType, entityId, entry) {
  const indexPath = path.join(STORAGE_DIR, `index_${entityType}.json`);
  
  let index = {};
  if (fs.existsSync(indexPath)) {
    const data = fs.readFileSync(indexPath, "utf8");
    index = JSON.parse(data);
  }

  if (!index[entityType]) {
    index[entityType] = {};
  }

  if (!index[entityType][entityId]) {
    index[entityType][entityId] = [];
  }

  index[entityType][entityId].push(entry);

  fs.writeFileSync(indexPath, JSON.stringify(index, null, 2), "utf8");
}

/**
 * Get index entry
 */
async function getIndexEntry(entityType, entityId) {
  const indexPath = path.join(STORAGE_DIR, `index_${entityType}.json`);
  
  if (!fs.existsSync(indexPath)) {
    return null;
  }

  const data = fs.readFileSync(indexPath, "utf8");
  const index = JSON.parse(data);

  if (!index[entityType] || !index[entityType][entityId]) {
    return null;
  }

  const entries = index[entityType][entityId];
  // Return the most recent entry
  return entries[entries.length - 1];
}

/**
 * List all offline records for an entity type
 */
export async function listOfflineRecords(entityType) {
  const indexPath = path.join(STORAGE_DIR, `index_${entityType}.json`);
  
  if (!fs.existsSync(indexPath)) {
    return [];
  }

  const data = fs.readFileSync(indexPath, "utf8");
  const index = JSON.parse(data);

  return index[entityType] || {};
}

/**
 * Delete offline record
 */
export async function deleteOfflineRecord(entityType, entityId) {
  try {
    const indexEntry = await getIndexEntry(entityType, entityId);
    
    if (indexEntry && fs.existsSync(indexEntry.filepath)) {
      fs.unlinkSync(indexEntry.filepath);
    }

    // Update index
    const indexPath = path.join(STORAGE_DIR, `index_${entityType}.json`);
    if (fs.existsSync(indexPath)) {
      const data = fs.readFileSync(indexPath, "utf8");
      const index = JSON.parse(data);
      
      if (index[entityType] && index[entityType][entityId]) {
        delete index[entityType][entityId];
        fs.writeFileSync(indexPath, JSON.stringify(index, null, 2), "utf8");
      }
    }

    return { success: true };
  } catch (error) {
    throw new Error(`Failed to delete offline record: ${error.message}`);
  }
}

/**
 * Clean up old offline records
 */
export async function cleanupOldRecords(maxAge = 30) {
  try {
    const files = fs.readdirSync(STORAGE_DIR);
    const now = Date.now();
    const maxAgeMs = maxAge * 24 * 60 * 60 * 1000; // Convert days to milliseconds
    let deletedCount = 0;

    for (const file of files) {
      if (file.endsWith(".enc")) {
        const filepath = path.join(STORAGE_DIR, file);
        const stats = fs.statSync(filepath);
        
        if (now - stats.mtimeMs > maxAgeMs) {
          fs.unlinkSync(filepath);
          deletedCount++;
        }
      }
    }

    return { success: true, deletedCount };
  } catch (error) {
    throw new Error(`Failed to cleanup old records: ${error.message}`);
  }
}
