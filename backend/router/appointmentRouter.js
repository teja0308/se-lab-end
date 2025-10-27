import express from "express";
import {
  deleteAppointment,
  getAllAppointments,
  postAppointment,
  updateAppointmentStatus,
  cancelAppointment,
  getPatientAppointments,
} from "../controller/appointmentController.js";
import {
  isUserAuthenticated
} from "../middlewares/auth.js";

const router = express.Router();

router.post("/post", isUserAuthenticated("Patient"), postAppointment);
router.get("/getall", isUserAuthenticated("Admin"), getAllAppointments);
router.get("/patient/appointments", isUserAuthenticated("Patient"), getPatientAppointments);
router.delete("/delete/:id", isUserAuthenticated("Admin"), deleteAppointment);
router.put(
  "/update/:id",
  isUserAuthenticated("Admin", "Doctor"),
  updateAppointmentStatus
);
router.put(
  "/cancel/:id",
  isUserAuthenticated("Patient"),
  cancelAppointment
);

export default router;