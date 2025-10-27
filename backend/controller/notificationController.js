import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import { Notification } from "../models/notificationSchema.js";
import ErrorHandler from "../middlewares/error.js";

// Get all notifications for a doctor
export const getDoctorNotifications = catchAsyncErrors(async (req, res, next) => {
  const doctorId = req.user._id;
  
  const notifications = await Notification.find({ doctorId })
    .populate('patientId', 'firstName lastName email phone')
    .populate('appointmentId')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    notifications,
  });
});

// Mark notification as read
export const markNotificationAsRead = catchAsyncErrors(async (req, res, next) => {
  const { notificationId } = req.params;
  const doctorId = req.user._id;

  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, doctorId },
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    return next(new ErrorHandler("Notification not found!", 404));
  }

  res.status(200).json({
    success: true,
    message: "Notification marked as read",
    notification,
  });
});

// Mark all notifications as read for a doctor
export const markAllNotificationsAsRead = catchAsyncErrors(async (req, res, next) => {
  const doctorId = req.user._id;

  await Notification.updateMany(
    { doctorId, isRead: false },
    { isRead: true }
  );

  res.status(200).json({
    success: true,
    message: "All notifications marked as read",
  });
});

// Get unread notification count for a doctor
export const getUnreadNotificationCount = catchAsyncErrors(async (req, res, next) => {
  const doctorId = req.user._id;

  const count = await Notification.countDocuments({
    doctorId,
    isRead: false,
  });

  res.status(200).json({
    success: true,
    unreadCount: count,
  });
});

// Delete a notification
export const deleteNotification = catchAsyncErrors(async (req, res, next) => {
  const { notificationId } = req.params;
  const doctorId = req.user._id;

  const notification = await Notification.findOneAndDelete({
    _id: notificationId,
    doctorId,
  });

  if (!notification) {
    return next(new ErrorHandler("Notification not found!", 404));
  }

  res.status(200).json({
    success: true,
    message: "Notification deleted successfully",
  });
});
