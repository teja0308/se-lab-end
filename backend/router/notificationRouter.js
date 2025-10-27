import express from "express";
import {
  getDoctorNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getUnreadNotificationCount,
  deleteNotification,
} from "../controller/notificationController.js";
import { isUserAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

// All notification routes require Doctor authentication
router.get("/doctor/notifications", isUserAuthenticated("Doctor"), getDoctorNotifications);
router.get("/doctor/unread-count", isUserAuthenticated("Doctor"), getUnreadNotificationCount);
router.put("/doctor/read/:notificationId", isUserAuthenticated("Doctor"), markNotificationAsRead);
router.put("/doctor/read-all", isUserAuthenticated("Doctor"), markAllNotificationsAsRead);
router.delete("/doctor/delete/:notificationId", isUserAuthenticated("Doctor"), deleteNotification);

export default router;
