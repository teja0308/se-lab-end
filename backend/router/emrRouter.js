import express from "express";
import {
  createEMR,
  getDoctorAppointments,
  getDoctorEMRs,
  getEMRById,
  updateEMR,
  getPatientEMRs,
  updateAppointmentStatus,
} from "../controller/emrController.js"; // This path will be correct once moved
import {
  isUserAuthenticated
} from "../middlewares/auth.js";

const router = express.Router();

// Doctor routes
router.post("/doctor/emr", isUserAuthenticated("Doctor"), createEMR);
router.get("/doctor/appointments", isUserAuthenticated("Doctor"), getDoctorAppointments);
router.get("/doctor/emrs", isUserAuthenticated("Doctor"), getDoctorEMRs);
router.put("/doctor/appointment/:id/status", isUserAuthenticated("Doctor"), updateAppointmentStatus);
router.put("/doctor/emr/:id", isUserAuthenticated("Doctor"), updateEMR);

// Patient routes
router.get("/patient/emrs", isUserAuthenticated("Patient"), getPatientEMRs);

export default router;