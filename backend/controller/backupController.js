import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { Backup } from "../models/backupSchema.js";
import { EMR } from "../models/emrSchema.js";
import { encrypt, generateChecksum } from "../utils/encryption.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create backup directory if it doesn't exist
const BACKUP_DIR = path.join(__dirname, "../data/backups");
if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

// Create EMR backup
export const createEMRBackup = catchAsyncErrors(async (req, res, next) => {
  const { backupType = "EMR", entityType = "EMR" } = req.body;

  try {
    const startDate = new Date();
    
    // Fetch EMR data
    const emrs = await EMR.find().populate("patientId doctorId appointmentId");
    
    if (emrs.length === 0) {
      return next(new ErrorHandler("No EMR records found to backup!", 404));
    }

    // Prepare backup data
    const backupData = {
      entityType,
      backupDate: startDate,
      recordCount: emrs.length,
      data: emrs.map(emr => emr.toObject()),
    };

    // Encrypt the backup data
    const encryptedData = encrypt(JSON.stringify(backupData));
    const checksum = generateChecksum(backupData);

    // Save to file
    const filename = `backup_${entityType}_${Date.now()}.enc`;
    const filepath = path.join(BACKUP_DIR, filename);
    fs.writeFileSync(filepath, encryptedData, "utf8");

    // Calculate file size
    const stats = fs.statSync(filepath);
    const size = stats.size;

    // Create backup record
    const backup = await Backup.create({
      backupType: "EMR",
      entityType,
      startDate,
      endDate: new Date(),
      recordCount: emrs.length,
      backupData: encryptedData,
      encryptionKey: process.env.ENCRYPTION_SECRET,
      checksum,
      size,
      storageLocation: filepath,
      status: "Completed",
      createdBy: req.user._id,
      autoBackup: false,
    });

    res.status(201).json({
      success: true,
      message: "Backup created successfully!",
      backup: {
        _id: backup._id,
        backupType: backup.backupType,
        recordCount: backup.recordCount,
        size: backup.size,
        status: backup.status,
        createdAt: backup.createdAt,
      },
    });
  } catch (error) {
    return next(new ErrorHandler(`Failed to create backup: ${error.message}`, 500));
  }
});

// Restore EMR from backup
export const restoreEMRBackup = catchAsyncErrors(async (req, res, next) => {
  const { backupId } = req.params;

  const backup = await Backup.findById(backupId);
  if (!backup) {
    return next(new ErrorHandler("Backup not found!", 404));
  }

  if (backup.status !== "Completed") {
    return next(new ErrorHandler("Cannot restore from incomplete backup!", 400));
  }

  try {
    // Read encrypted file
    const encryptedData = fs.readFileSync(backup.storageLocation, "utf8");
    
    // The encrypted data is already stored in the database
    const { decrypt } = await import("../utils/encryption.js");
    const decryptedData = JSON.parse(decrypt(encryptedData));

    // Verify checksum
    const calculatedChecksum = generateChecksum(decryptedData);
    if (calculatedChecksum !== backup.checksum) {
      return next(new ErrorHandler("Backup data integrity check failed!", 400));
    }

    // Here you would typically restore the data
    // For safety, we'll just return the data info
    
    res.status(200).json({
      success: true,
      message: "Backup data verified successfully!",
      backupInfo: {
        recordCount: decryptedData.recordCount,
        backupDate: decryptedData.backupDate,
        note: "To restore data, please implement restoration logic based on your requirements",
      },
    });

    // Update backup status
    await Backup.findByIdAndUpdate(backupId, {
      status: "Restored",
      restoredBy: req.user._id,
      restoredAt: new Date(),
    });
  } catch (error) {
    return next(new ErrorHandler(`Failed to restore backup: ${error.message}`, 500));
  }
});

// List all backups
export const listBackups = catchAsyncErrors(async (req, res, next) => {
  const backups = await Backup.find()
    .populate("createdBy", "firstName lastName email")
    .populate("restoredBy", "firstName lastName email")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    backups,
  });
});

// Get backup details
export const getBackupDetails = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;

  const backup = await Backup.findById(id)
    .populate("createdBy", "firstName lastName email")
    .populate("restoredBy", "firstName lastName email");

  if (!backup) {
    return next(new ErrorHandler("Backup not found!", 404));
  }

  res.status(200).json({
    success: true,
    backup,
  });
});

// Delete backup
export const deleteBackup = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;

  const backup = await Backup.findById(id);
  if (!backup) {
    return next(new ErrorHandler("Backup not found!", 404));
  }

  // Delete file if exists
  if (fs.existsSync(backup.storageLocation)) {
    fs.unlinkSync(backup.storageLocation);
  }

  await Backup.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    message: "Backup deleted successfully!",
  });
});
