import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { EMR } from "../models/emrSchema.js";
import { Appointment } from "../models/appointmentSchema.js";
import { User } from "../models/userSchema.js";

// Create new EMR
export const createEMR = catchAsyncErrors(async (req, res, next) => {
  const {
    appointmentId,
    chiefComplaint,
    historyOfPresentIllness,
    physicalExamination,
    diagnosis,
    treatment,
    medications,
    followUpDate,
    notes,
    vitalSigns,
  } = req.body;

  if (
    !appointmentId ||
    !chiefComplaint ||
    !historyOfPresentIllness ||
    !physicalExamination ||
    !diagnosis ||
    !treatment
  ) {
    return next(new ErrorHandler("Please fill all required fields!", 400));
  }

  // Verify appointment exists and belongs to this doctor
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) {
    return next(new ErrorHandler("Appointment not found!", 404));
  }

  if (appointment.doctorId.toString() !== req.user._id.toString()) {
    return next(new ErrorHandler("You can only create EMR for your own appointments!", 403));
  }

  // Check if EMR already exists for this appointment
  const existingEMR = await EMR.findOne({ appointmentId });
  if (existingEMR) {
    return next(new ErrorHandler("EMR already exists for this appointment!", 400));
  }

  const emr = await EMR.create({
    patientId: appointment.patientId,
    doctorId: req.user._id,
    appointmentId,
    chiefComplaint,
    historyOfPresentIllness,
    physicalExamination,
    diagnosis,
    treatment,
    medications: medications || [],
    followUpDate,
    notes,
    vitalSigns: vitalSigns || {},
  });

  // Update appointment status to completed
  await Appointment.findByIdAndUpdate(appointmentId, { 
    status: "Completed",
    hasVisited: true 
  });

  res.status(201).json({
    success: true,
    message: "EMR created successfully!",
    emr,
  });
});

// Get all appointments for a doctor
export const getDoctorAppointments = catchAsyncErrors(async (req, res, next) => {
  const appointments = await Appointment.find({ 
    doctorId: req.user._id 
  }).populate('patientId', 'firstName lastName email phone nic dob gender');

  res.status(200).json({
    success: true,
    appointments,
  });
});

// Get EMRs created by doctor
export const getDoctorEMRs = catchAsyncErrors(async (req, res, next) => {
  const emrs = await EMR.find({ 
    doctorId: req.user._id 
  })
  .populate('patientId', 'firstName lastName email phone nic dob gender')
  .populate('appointmentId', 'appointment_date department')
  .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    emrs,
  });
});

// Get EMR by ID
export const getEMRById = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  
  const emr = await EMR.findById(id)
    .populate('patientId', 'firstName lastName email phone nic dob gender')
    .populate('doctorId', 'firstName lastName email doctorDepartment')
    .populate('appointmentId', 'appointment_date department');

  if (!emr) {
    return next(new ErrorHandler("EMR not found!", 404));
  }

  // Check if user has access to this EMR
  if (emr.doctorId._id.toString() !== req.user._id.toString() && 
      emr.patientId._id.toString() !== req.user._id.toString()) {
    return next(new ErrorHandler("You don't have access to this EMR!", 403));
  }

  res.status(200).json({
    success: true,
    emr,
  });
});

// Update EMR
export const updateEMR = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  
  const emr = await EMR.findById(id);
  if (!emr) {
    return next(new ErrorHandler("EMR not found!", 404));
  }

  // Only the doctor who created the EMR can update it
  if (emr.doctorId.toString() !== req.user._id.toString()) {
    return next(new ErrorHandler("You can only update your own EMRs!", 403));
  }

  const updatedEMR = await EMR.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: "EMR updated successfully!",
    emr: updatedEMR,
  });
});

// Get patient's EMRs (for patients to view their medical records)
export const getPatientEMRs = catchAsyncErrors(async (req, res, next) => {
  const emrs = await EMR.find({ 
    patientId: req.user._id 
  })
  .populate('doctorId', 'firstName lastName email doctorDepartment')
  .populate('appointmentId', 'appointment_date department')
  .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    emrs,
  });
});

// Update appointment status (for doctors to accept/reject appointments)
export const updateAppointmentStatus = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!["Pending", "Accepted", "Rejected"].includes(status)) {
    return next(new ErrorHandler("Invalid status!", 400));
  }

  const appointment = await Appointment.findById(id);
  if (!appointment) {
    return next(new ErrorHandler("Appointment not found!", 404));
  }

  // Security check: Ensure the appointment belongs to the logged-in doctor
  if (appointment.doctorId.toString() !== req.user._id.toString()) {
    return next(new ErrorHandler("You can only update your own appointments!", 403));
  }

  await Appointment.findByIdAndUpdate(id, { status }, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: `Appointment ${status.toLowerCase()} successfully!`,
  });
});
