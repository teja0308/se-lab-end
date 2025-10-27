import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema({
  entityType: {
    type: String,
    required: true,
    enum: ["EMR", "Appointment", "User", "Patient"],
  },
  entityId: {
    type: mongoose.Schema.ObjectId,
    required: true,
    refPath: "entityType",
  },
  action: {
    type: String,
    required: true,
    enum: ["CREATE", "UPDATE", "DELETE", "VIEW", "ACCESS"],
  },
  userId: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true,
  },
  userRole: {
    type: String,
    required: true,
    enum: ["Patient", "Doctor", "Admin"],
  },
  changes: {
    field: String,
    oldValue: mongoose.Schema.Types.Mixed,
    newValue: mongoose.Schema.Types.Mixed,
  },
  ipAddress: String,
  userAgent: String,
  description: String,
  timestamp: {
    type: Date,
    default: Date.now,
  },
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
  },
}, {
  timestamps: true,
});

// Index for efficient queries
auditLogSchema.index({ entityType: 1, entityId: 1 });
auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ action: 1 });

export const AuditLog = mongoose.model("AuditLog", auditLogSchema);
