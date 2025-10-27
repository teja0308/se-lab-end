import express from "express";
import {
  addNewAdmin,
  addNewDoctor,
  getAllDoctors,
  getUserDetails,
  getMe,
  login,
  register,
  logout,
  updateDoctorAvailability,
  getDoctorAvailability,
  getAvailableDoctors,
  deleteDoctor,
} from "../controller/userController.js";
import { isUserAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/admin/addnew", isUserAuthenticated("Admin"), addNewAdmin);
router.post("/doctor/addnew", isUserAuthenticated("Admin"), addNewDoctor);
router.get("/doctors", isUserAuthenticated("Patient", "Admin", "Doctor"), getAllDoctors);
router.get("/patient/me", isUserAuthenticated("Patient"), getUserDetails);
router.get("/doctor/me", isUserAuthenticated("Doctor"), getUserDetails);
router.get("/admin/me", isUserAuthenticated("Admin"), getUserDetails);
router.get("/me", isUserAuthenticated("Admin", "Patient", "Doctor"), getMe);
router.post("/logout", isUserAuthenticated("Admin", "Patient", "Doctor"), logout);

// Doctor availability routes
router.get("/doctor/availability", isUserAuthenticated("Doctor"), getDoctorAvailability);
router.put("/doctor/availability", isUserAuthenticated("Doctor"), updateDoctorAvailability);

// Available doctors for appointment booking
router.get("/doctors/available", getAvailableDoctors);

// Delete doctor (Admin only)
router.delete("/doctor/:id", isUserAuthenticated("Admin"), deleteDoctor);

export default router;
