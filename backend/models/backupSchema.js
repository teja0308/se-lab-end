import mongoose from "mongoose";

const backupSchema = new mongoose.Schema({
  backupType: {
    type: String,
    required: true,
    enum: ["Full", "Incremental", "EMR", "User", "Appointment"],
  },
  entityType: {
    type: String,
    enum: ["EMR", "Appointment", "User", "All"],
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  recordCount: {
    type: Number,
    default: 0,
  },
  backupData: {
    type: String, // Encrypted JSON data
    required: true,
  },
  encryptionKey: {
    type: String, // Key ID or reference
    required: true,
  },
  checksum: {
    type: String,
    required: true,
  },
  size: {
    type: Number, // Size in bytes
    required: true,
  },
  storageLocation: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["In Progress", "Completed", "Failed", "Restored", "Expired"],
    default: "In Progress",
  },
  errorMessage: String,
  createdBy: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
  },
  restoredBy: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
  },
  restoredAt: Date,
  retentionPeriod: {
    type: Number, // Days
    default: 365,
  },
  expiryDate: Date,
  autoBackup: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

// Index for efficient queries
backupSchema.index({ backupType: 1, startDate: -1 });
backupSchema.index({ status: 1 });
backupSchema.index({ expiryDate: 1 });
backupSchema.index({ createdAt: -1 });

// Auto-calculate expiry date
backupSchema.pre("save", function(next) {
  if (this.isNew && this.retentionPeriod) {
    this.expiryDate = new Date();
    this.expiryDate.setDate(this.expiryDate.getDate() + this.retentionPeriod);
  }
  next();
});

export const Backup = mongoose.model("Backup", backupSchema);
