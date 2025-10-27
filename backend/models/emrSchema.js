import mongoose from "mongoose";
import bcrypt from "bcrypt";

const emrSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: [true, "Patient ID is required!"],
  },
  doctorId: {
    type: mongoose.Schema.ObjectId,
    ref: "User", 
    required: [true, "Doctor ID is required!"],
  },
  appointmentId: {
    type: mongoose.Schema.ObjectId,
    ref: "Appointment",
    required: [true, "Appointment ID is required!"],
  },
  visitDate: {
    type: Date,
    default: Date.now,
  },
  chiefComplaint: {
    type: String,
    required: [true, "Chief complaint is required!"],
  },
  historyOfPresentIllness: {
    type: String,
    required: [true, "History of present illness is required!"],
  },
  physicalExamination: {
    type: String,
    required: [true, "Physical examination findings are required!"],
  },
  diagnosis: {
    type: String,
    required: [true, "Diagnosis is required!"],
  },
  treatment: {
    type: String,
    required: [true, "Treatment plan is required!"],
  },
  medications: [{
    name: String,
    dosage: String,
    frequency: String,
    duration: String,
  }],
  followUpDate: {
    type: Date,
  },
  notes: {
    type: String,
  },
  vitalSigns: {
    bloodPressure: String,
    heartRate: String,
    temperature: String,
    respiratoryRate: String,
    oxygenSaturation: String,
  },
  status: {
    type: String,
    enum: ["Active", "Completed", "Cancelled"],
    default: "Active",
  },
}, {
  timestamps: true,
});

// Add index for better query performance
emrSchema.index({ patientId: 1, visitDate: -1 });
emrSchema.index({ doctorId: 1, visitDate: -1 });
emrSchema.index({ status: 1 });

emrSchema.pre("save", async function (next) {
  if (!this.isModified("diagnosis")) {
    next();
  }
  this.diagnosis = await bcrypt.hash(this.diagnosis, 10);
  this.historyOfPresentIllness = await bcrypt.hash(this.historyOfPresentIllness, 10);
  this.physicalExamination = await bcrypt.hash(this.physicalExamination, 10);
  this.treatment = await bcrypt.hash(this.treatment, 10);
});

export const EMR = mongoose.model("EMR", emrSchema);
