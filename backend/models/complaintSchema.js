import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, "First Name Is Required!"],
    minLength: [3, "First Name Must Contain At Least 3 Characters!"],
  },
  lastName: {
    type: String,
    required: [true, "Last Name Is Required!"],
    minLength: [3, "Last Name Must Contain At Least 3 Characters!"],
  },
  email: {
    type: String,
    required: [true, "Email Is Required!"],
    validate: {
      validator: function(v) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      },
      message: "Please provide a valid email!"
    }
  },
  phone: {
    type: String,
    required: [true, "Phone Number Is Required!"],
    minLength: [10, "Phone Number Must Contain At Least 10 Digits!"],
  },
  subject: {
    type: String,
    required: [true, "Subject Is Required!"],
    minLength: [5, "Subject Must Contain At Least 5 Characters!"],
  },
  message: {
    type: String,
    required: [true, "Message Is Required!"],
    minLength: [10, "Message Must Contain At Least 10 Characters!"],
  },
  status: {
    type: String,
    enum: ["Pending", "In Progress", "Resolved", "Closed"],
    default: "Pending",
  },
  priority: {
    type: String,
    enum: ["Low", "Medium", "High", "Urgent"],
    default: "Medium",
  },
  adminNotes: {
    type: String,
    default: "",
  },
  resolvedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt field before saving
complaintSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

export const Complaint = mongoose.model("Complaint", complaintSchema);
