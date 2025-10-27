import express from "express";
import {
  createComplaint,
  getAllComplaints,
  getComplaintById,
  updateComplaintStatus,
  deleteComplaint,
  getComplaintStats,
} from "../controller/complaintController.js";
import { isUserAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

// Public route - anyone can submit a complaint
router.post("/submit", createComplaint);

// Admin routes
router.get("/admin/all", isUserAuthenticated("Admin"), getAllComplaints);
router.get("/admin/stats", isUserAuthenticated("Admin"), getComplaintStats);
router.get("/admin/:id", isUserAuthenticated("Admin"), getComplaintById);
router.put("/admin/:id/status", isUserAuthenticated("Admin"), updateComplaintStatus);
router.delete("/admin/:id", isUserAuthenticated("Admin"), deleteComplaint);

export default router;
