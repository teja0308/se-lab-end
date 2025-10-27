import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  doctorId: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: [true, "Doctor ID is required!"],
  },
  patientId: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: [true, "Patient ID is required!"],
  },
  appointmentId: {
    type: mongoose.Schema.ObjectId,
    ref: "Appointment",
    required: [true, "Appointment ID is required!"],
  },
  type: {
    type: String,
    enum: ["appointment_booking", "appointment_cancellation", "appointment_update"],
    default: "appointment_booking",
  },
  title: {
    type: String,
    required: [true, "Notification title is required!"],
  },
  message: {
    type: String,
    required: [true, "Notification message is required!"],
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  appointmentDate: {
    type: String,
    required: [true, "Appointment date is required!"],
  },
  patientName: {
    type: String,
    required: [true, "Patient name is required!"],
  },
  department: {
    type: String,
    required: [true, "Department is required!"],
  },
}, {
  timestamps: true,
});

export const Notification = mongoose.model("Notification", notificationSchema);
