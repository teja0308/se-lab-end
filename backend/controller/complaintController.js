import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { Complaint } from "../models/complaintSchema.js";

// Create a new complaint
export const createComplaint = catchAsyncErrors(async (req, res, next) => {
  const { firstName, lastName, email, phone, subject, message } = req.body;

  if (!firstName || !lastName || !email || !phone || !subject || !message) {
    return next(new ErrorHandler("Please fill all required fields!", 400));
  }

  const complaint = await Complaint.create({
    firstName,
    lastName,
    email,
    phone,
    subject,
    message,
  });

  res.status(201).json({
    success: true,
    message: "Complaint submitted successfully! We will get back to you soon.",
    complaint,
  });
});

// Get all complaints (Admin only)
export const getAllComplaints = catchAsyncErrors(async (req, res, next) => {
  const complaints = await Complaint.find().sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    complaints,
  });
});

// Get complaint by ID
export const getComplaintById = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  
  const complaint = await Complaint.findById(id);
  if (!complaint) {
    return next(new ErrorHandler("Complaint not found!", 404));
  }

  res.status(200).json({
    success: true,
    complaint,
  });
});

// Update complaint status (Admin only)
export const updateComplaintStatus = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  const { status, adminNotes, priority } = req.body;

  const complaint = await Complaint.findById(id);
  if (!complaint) {
    return next(new ErrorHandler("Complaint not found!", 404));
  }

  const updateData = { status };
  
  if (adminNotes) {
    updateData.adminNotes = adminNotes;
  }
  
  if (priority) {
    updateData.priority = priority;
  }

  // If status is being changed to Resolved or Closed, set resolvedAt
  if (status === "Resolved" || status === "Closed") {
    updateData.resolvedAt = new Date();
  }

  const updatedComplaint = await Complaint.findByIdAndUpdate(
    id,
    updateData,
    {
      new: true,
      runValidators: true,
    }
  );

  res.status(200).json({
    success: true,
    message: "Complaint status updated successfully!",
    complaint: updatedComplaint,
  });
});

// Delete complaint (Admin only)
export const deleteComplaint = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;

  const complaint = await Complaint.findById(id);
  if (!complaint) {
    return next(new ErrorHandler("Complaint not found!", 404));
  }

  await complaint.deleteOne();

  res.status(200).json({
    success: true,
    message: "Complaint deleted successfully!",
  });
});

// Get complaint statistics (Admin only)
export const getComplaintStats = catchAsyncErrors(async (req, res, next) => {
  const totalComplaints = await Complaint.countDocuments();
  const pendingComplaints = await Complaint.countDocuments({ status: "Pending" });
  const inProgressComplaints = await Complaint.countDocuments({ status: "In Progress" });
  const resolvedComplaints = await Complaint.countDocuments({ status: "Resolved" });
  const closedComplaints = await Complaint.countDocuments({ status: "Closed" });
  
  const urgentComplaints = await Complaint.countDocuments({ priority: "Urgent" });
  const highPriorityComplaints = await Complaint.countDocuments({ priority: "High" });

  res.status(200).json({
    success: true,
    stats: {
      total: totalComplaints,
      pending: pendingComplaints,
      inProgress: inProgressComplaints,
      resolved: resolvedComplaints,
      closed: closedComplaints,
      urgent: urgentComplaints,
      highPriority: highPriorityComplaints,
    },
  });
});
