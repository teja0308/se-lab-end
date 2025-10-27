import express from "express";
import {
  createEMR,
  getDoctorAppointments,
  getDoctorEMRs,
  getEMRById,
  updateEMR,
  getPatientEMRs,
  updateAppointmentStatus,
} from "../../../backend/controller/emrController";
import {
  isDoctorAuthenticated,
  isPatientAuthenticated,
} from "../middlewares/auth.js";

const router = express.Router();

// Doctor routes
router.post("/doctor/emr", isDoctorAuthenticated, createEMR);
router.get("/doctor/appointments", isDoctorAuthenticated, getDoctorAppointments);
router.get("/doctor/emrs", isDoctorAuthenticated, getDoctorEMRs);
router.put("/doctor/appointment/:id/status", isDoctorAuthenticated, updateAppointmentStatus);

// Patient routes
router.get("/patient/emrs", isPatientAuthenticated, getPatientEMRs);

export default router;