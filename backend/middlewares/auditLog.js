import { AuditLog } from "../models/auditLogSchema.js";

/**
 * Middleware to log EMR operations
 */
export const auditEMRAction = async (entityType, entityId, action, userId, userRole, req, changes = {}) => {
  try {
    await AuditLog.create({
      entityType,
      entityId,
      action,
      userId,
      userRole,
      changes,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.headers["user-agent"],
      timestamp: new Date(),
    });
  } catch (error) {
    console.error("Failed to create audit log:", error);
    // Don't throw error to avoid breaking the main operation
  }
};

/**
 * Middleware factory to audit specific actions
 */
export const withAuditLog = (entityType, action) => {
  return async (req, res, next) => {
    const originalSend = res.json;
    
    res.json = async function(data) {
      // Audit the action after response
      if (req.user && data.success) {
        const entityId = req.params.id || data.emr?._id || data.appointment?._id;
        
        if (entityId) {
          await auditEMRAction(
            entityType,
            entityId,
            action,
            req.user._id,
            req.user.role,
            req,
            req.body
          );
        }
      }
      
      return originalSend.call(this, data);
    };
    
    next();
  };
};
