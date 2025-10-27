import express from "express";
import {
  createEMRBackup,
  restoreEMRBackup,
  listBackups,
  getBackupDetails,
  deleteBackup,
} from "../controller/backupController.js";
import { isUserAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

// All backup routes require Admin authentication
router.post("/create", isUserAuthenticated("Admin"), createEMRBackup);
router.post("/restore/:backupId", isUserAuthenticated("Admin"), restoreEMRBackup);
router.get("/list", isUserAuthenticated("Admin"), listBackups);
router.get("/:id", isUserAuthenticated("Admin"), getBackupDetails);
router.delete("/:id", isUserAuthenticated("Admin"), deleteBackup);

export default router;
