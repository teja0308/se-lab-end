import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { Appointment } from "../models/appointmentSchema.js";
import { User } from "../models/userSchema.js";
import { Notification } from "../models/notificationSchema.js";

export const postAppointment = catchAsyncErrors(async (req, res, next) => {
  const {
    firstName,
    lastName,
    email,
    phone,
    nic,
    dob,
    gender,
    appointment_date,
    department,
    doctor_firstName,
    doctor_lastName,
    hasVisited,
    address,
    doctorId,
  } = req.body;
  if (
    !firstName ||
    !lastName ||
    !email ||
    !phone ||
    !nic ||
    !dob ||
    !gender ||
    !appointment_date ||
    !department ||
    !doctor_firstName ||
    !doctor_lastName ||
    !address ||
    !doctorId
  ) {
    return next(new ErrorHandler("Please Fill Full Form!", 400));
  }

  if (req.user.role !== "Patient") {
    return next(new ErrorHandler("Only patients can book appointments!", 403));
  }
  const patientId = req.user._id;
  
  const doctor = await User.findById(doctorId);
  if (!doctor || doctor.role !== "Doctor") {
    return next(new ErrorHandler("Doctor not found!", 404));
  }
  
  const appointment = await Appointment.create({
    firstName,
    lastName,
    email,
    phone,
    nic,
    dob,
    gender,
    appointment_date,
    department,
    doctor: {
      firstName: doctor_firstName,
      lastName: doctor_lastName,
    },
    hasVisited,
    address,
    doctorId,
    patientId,
  });

  // Create notification for the doctor
  const notification = await Notification.create({
    doctorId,
    patientId,
    appointmentId: appointment._id,
    type: "appointment_booking",
    title: "New Appointment Booking",
    message: `${firstName} ${lastName} has booked an appointment with you for ${appointment_date}`,
    appointmentDate: appointment_date,
    patientName: `${firstName} ${lastName}`,
    department: department,
  });

  res.status(200).json({
    success: true,
    message: "Appointment Sent Successfully!",
    appointment,
  });
});

export const getAllAppointments = catchAsyncErrors(async (req, res, next) => {
  const appointments = await Appointment.find();
  res.status(200).json({
    success: true,
    appointments,
  });
});

export const deleteAppointment = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  const appointment = await Appointment.findById(id);
  if (!appointment) {
    return next(new ErrorHandler("Appointment Not Found!", 404));
  }
  await appointment.deleteOne();
  res.status(200).json({
    success: true,
    message: "Appointment Deleted!",
  });
});

export const updateAppointmentStatus = catchAsyncErrors(
  async (req, res, next) => {
    const { id } = req.params;
    let appointment = await Appointment.findById(id);
    if (!appointment) {
      return next(new ErrorHandler("Appointment not found!", 404));
    }
    const { status } = req.body;
    if (!status || !["Pending", "Accepted", "Rejected"].includes(status)) {
      return next(new ErrorHandler("Please provide a valid status!", 400));
    }
    appointment = await Appointment.findByIdAndUpdate(
      id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );
    res.status(200).json({
      success: true,
      message: "Appointment Status Updated!",
      appointment,
    });
  }
);

// Cancel appointment by patient
export const cancelAppointment = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  const patientId = req.user._id;

  const appointment = await Appointment.findById(id);
  if (!appointment) {
    return next(new ErrorHandler("Appointment not found!", 404));
  }

  // Check if the appointment belongs to the logged-in patient
  if (appointment.patientId.toString() !== patientId.toString()) {
    return next(new ErrorHandler("You can only cancel your own appointments!", 403));
  }

  // Check if appointment is in pending state
  if (appointment.status !== "Pending") {
    return next(new ErrorHandler("You can only cancel pending appointments!", 400));
  }

  // Update appointment status to cancelled
  const cancelledAppointment = await Appointment.findByIdAndUpdate(
    id,
    { status: "Cancelled" },
    {
      new: true,
      runValidators: true,
    }
  );

  res.status(200).json({
    success: true,
    message: "Appointment cancelled successfully!",
    appointment: cancelledAppointment,
  });
});

// Get patient's appointments
export const getPatientAppointments = catchAsyncErrors(async (req, res, next) => {
  const patientId = req.user._id;
  
  const appointments = await Appointment.find({ 
    patientId 
  }).populate('doctorId', 'firstName lastName email doctorDepartment');

  res.status(200).json({
    success: true,
    appointments,
  });
});
