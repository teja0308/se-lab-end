import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import { User } from "../models/userSchema.js";
import { Appointment } from "../models/appointmentSchema.js";
import ErrorHandler from "../middlewares/error.js";
import { generateToken } from "../utils/jwtToken.js";
import cloudinary from "cloudinary";

// Universal registration endpoint for all roles
export const register = catchAsyncErrors(async (req, res, next) => {
  console.log("=== UNIVERSAL REGISTER CONTROLLER CALLED ===");

  // Clear any existing tokens
  res.clearCookie("adminToken", { path: "/" });
  res.clearCookie("patientToken", { path: "/" });
  res.clearCookie("doctorToken", { path: "/" });

  console.log("Request body:", req.body);
  
  const { firstName, lastName, email, phone, nic, dob, gender, password, role } = req.body;
  
  console.log("Extracted data:", {
    firstName,
    lastName,
    email,
    phone,
    nic,
    dob,
    gender,
    role,
    password: password ? "***provided***" : "missing"
  });
  
  if (
    !firstName ||
    !lastName ||
    !email ||
    !phone ||
    !nic ||
    !dob ||
    !gender ||
    !password ||
    !role
  ) {
    console.log("Validation failed - missing required fields");
    return next(new ErrorHandler("Please Fill Full Form!", 400));
  }

  // Validate role
  if (!["Patient", "Doctor", "Admin"].includes(role)) {
    console.log("Invalid role:", role);
    return next(new ErrorHandler("Invalid Role!", 400));
  }

  // Add password strength validation
  if (password.length < 8) {
    return next(new ErrorHandler("Password must be at least 8 characters long!", 400));
  }

  console.log("Validation passed, checking if user exists...");
  const isRegistered = await User.findOne({ email });
  if (isRegistered) {
    console.log("User already exists with email:", email);
    return next(new ErrorHandler("User already Registered!", 400));
  }

  console.log("Creating new user...");
  try {
    const userData = {
      firstName,
      lastName,
      email,
      phone,
      nic,
      dob,
      gender,
      password,
      role,
    };

    // Add department for doctors
    if (role === "Doctor") {
      userData.doctorDepartment = req.body.doctorDepartment || "General";
      userData.specialty=req.body.specialty;
        userData.qualifications=req.body.qualifications;
        userData.medicalLicense=req.body.medicalLicense;
        userData.clinicAffiliation=req.body.clinicAffiliation;
        userData.consultationFees=req.body.consultationFees;
        userData.bio=req.body.bio;
        userData.yearsOfExperience=req.body.yearsOfExperience;
    }

    const user = await User.create(userData);
    console.log("User created successfully:", user.email, "Role:", user.role);
    generateToken(user, "User Registered Successfully!", 201, res);
  } catch (error) {
    console.log("Error creating user:", error);
    return next(new ErrorHandler(error.message, 500));
  }
});

export const login = catchAsyncErrors(async (req, res, next) => {
  console.log("=== LOGIN CONTROLLER CALLED ===");
  console.log("Request body:", req.body);

  // Clear any existing tokens to ensure a clean login
  res.clearCookie("adminToken", { path: "/" });
  res.clearCookie("patientToken", { path: "/" });
  res.clearCookie("doctorToken", { path: "/" });

  console.log("Request headers:", req.headers);
  
  const { email, password, role } = req.body;
  console.log("Login data:", { email, role, password: password ? "***provided***" : "missing" });
  
  if (!email || !password || !role) {
    console.log("Validation failed - missing required fields");
    return next(new ErrorHandler("Please Fill Full Form!", 400));
  }
  
  console.log("Looking for user with email:", email);
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    console.log("User not found with email:", email);
    return next(new ErrorHandler("Invalid Email Or Password!", 400));
  }

  console.log("User found, checking password...");
  const isPasswordMatch = await user.comparePassword(password);
  if (!isPasswordMatch) {
    console.log("Password does not match");
    return next(new ErrorHandler("Invalid Email Or Password!", 400));
  }
  if (role !== user.role) {
    console.log("Role mismatch. Expected:", role, "User role:", user.role);
    return next(new ErrorHandler(`User Not Found With This Role!`, 400));
  }
  
  console.log("Login successful for user:", email);
  generateToken(user, "Login Successfully!", 201, res);
});

export const addNewAdmin = catchAsyncErrors(async (req, res, next) => {
  const { firstName, lastName, email, phone, nic, dob, gender, password } =
    req.body;
  if (
    !firstName ||
    !lastName ||
    !email ||
    !phone ||
    !nic ||
    !dob ||
    !gender ||
    !password
  ) {
    return next(new ErrorHandler("Please Fill Full Form!", 400));
  }

  const isRegistered = await User.findOne({ email });
  if (isRegistered) {
    return next(new ErrorHandler("Admin With This Email Already Exists!", 400));
  }

  const admin = await User.create({
    firstName,
    lastName,
    email,
    phone,
    nic,
    dob,
    gender,
    password,
    role: "Admin",
  });
  res.status(200).json({
    success: true,
    message: "New Admin Registered",
    admin,
  });
});

export const addNewDoctor = catchAsyncErrors(async (req, res, next) => {
  const docAvatar = req.files && req.files.docAvatar;
  if (!docAvatar) {
    return next(new ErrorHandler("Doctor Avatar is required!", 400));
  }
  const allowedFormats = ["image/png", "image/jpeg", "image/webp"];
  if (!allowedFormats.includes(docAvatar.mimetype)) {
    return next(new ErrorHandler("File Format Not Supported!", 400));
  }
  const {
    firstName,
    lastName,
    email,
    phone,
    nic,
    dob,
    gender,
    password,
    doctorDepartment,
    // Extended doctor profile fields
    specialty,
    qualifications,
    medicalLicense,
    clinicAffiliation,
    consultationFees,
    bio,
    yearsOfExperience,
    availability,
  } = req.body;
  if (
    !firstName ||
    !lastName ||
    !email ||
    !phone ||
    !nic ||
    !dob ||
    !gender ||
    !password ||
    !doctorDepartment ||
    !docAvatar
  ) {
    return next(new ErrorHandler("Please Fill Full Form!", 400));
  }
  const isRegistered = await User.findOne({ email });
  if (isRegistered) {
    return next(
      new ErrorHandler("Doctor With This Email Already Exists!", 400)
    );
  }
  const cloudinaryResponse = await cloudinary.uploader.upload(
    docAvatar.tempFilePath
  );
  if (!cloudinaryResponse || cloudinaryResponse.error) {
    console.error(
      "Cloudinary Error:",
      cloudinaryResponse.error || "Unknown Cloudinary error"
    );
    return next(
      new ErrorHandler("Failed To Upload Doctor Avatar To Cloudinary", 500)
    );
  }
  // Parse JSON fields if they come as strings
  let parsedQualifications = qualifications;
  let parsedMedicalLicense = medicalLicense;
  let parsedClinicAffiliation = clinicAffiliation;
  let parsedAvailability = availability;

  if (typeof qualifications === 'string') {
    try {
      parsedQualifications = JSON.parse(qualifications);
    } catch (e) {
      parsedQualifications = [];
    }
  }

  if (typeof medicalLicense === 'string') {
    try {
      parsedMedicalLicense = JSON.parse(medicalLicense);
    } catch (e) {
      parsedMedicalLicense = {};
    }
  }

  if (typeof clinicAffiliation === 'string') {
    try {
      parsedClinicAffiliation = JSON.parse(clinicAffiliation);
    } catch (e) {
      parsedClinicAffiliation = {};
    }
  }

  if (typeof availability === 'string') {
    try {
      parsedAvailability = JSON.parse(availability);
    } catch (e) {
      parsedAvailability = {};
    }
  }

  const doctor = await User.create({
    firstName,
    lastName,
    email,
    phone,
    nic,
    dob,
    gender,
    password,
    role: "Doctor",
    doctorDepartment,
    docAvatar: {
      public_id: cloudinaryResponse.public_id,
      url: cloudinaryResponse.secure_url,
    },
    doctorProfile: {
      specialty: specialty || doctorDepartment,
      qualifications: parsedQualifications || [],
      medicalLicense: parsedMedicalLicense || {},
      clinicAffiliation: parsedClinicAffiliation || {},
      consultationFees: consultationFees ? parseFloat(consultationFees) : 0,
      bio: bio || "",
      yearsOfExperience: yearsOfExperience ? parseInt(yearsOfExperience) : 0,
    },
    availability: parsedAvailability || {
      startTime: "09:00",
      endTime: "17:00",
      workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      isAvailable: true,
    },
  });
  res.status(200).json({
    success: true,
    message: "New Doctor Registered",
    doctor,
  });
});

export const getAllDoctors = catchAsyncErrors(async (req, res, next) => {
  const doctors = await User.find({ role: "Doctor" });
  res.status(200).json({
    success: true,
    doctors,
  });
});

export const getUserDetails = catchAsyncErrors(async (req, res, next) => {
  const user = req.user;
  res.status(200).json({
    success: true,
    user,
  });
});

// Universal "me" endpoint
export const getMe = catchAsyncErrors(async (req, res, next) => {
  const user = req.user;
  res.status(200).json({
    success: true,
    user,
  });
});

// Universal Logout function
export const logout = catchAsyncErrors(async (req, res, next) => {
  res
    .status(200)
    .cookie("adminToken", "", { httpOnly: true, path: "/", expires: new Date(Date.now()) })
    .cookie("patientToken", "", { httpOnly: true, path: "/", expires: new Date(Date.now()) })
    .cookie("doctorToken", "", { httpOnly: true, path: "/", expires: new Date(Date.now()) })
    .json({
      success: true,
      message: "User Logged Out Successfully.",
    });
});


// Update doctor availability
export const updateDoctorAvailability = catchAsyncErrors(async (req, res, next) => {
  const { startTime, endTime, workingDays, isAvailable } = req.body;
  
  // Validate time format (HH:MM)
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
  
  if (startTime && !timeRegex.test(startTime)) {
    return next(new ErrorHandler("Start time must be in HH:MM format", 400));
  }
  
  if (endTime && !timeRegex.test(endTime)) {
    return next(new ErrorHandler("End time must be in HH:MM format", 400));
  }
  
  // Validate that start time is before end time
  if (startTime && endTime && startTime >= endTime) {
    return next(new ErrorHandler("Start time must be before end time", 400));
  }
  
  // Validate working days
  const validDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  if (workingDays && !Array.isArray(workingDays)) {
    return next(new ErrorHandler("Working days must be an array", 400));
  }
  
  if (workingDays && workingDays.some(day => !validDays.includes(day))) {
    return next(new ErrorHandler("Invalid working day provided", 400));
  }
  
  const updateData = {};
  if (startTime !== undefined) updateData["availability.startTime"] = startTime;
  if (endTime !== undefined) updateData["availability.endTime"] = endTime;
  if (workingDays !== undefined) updateData["availability.workingDays"] = workingDays;
  if (isAvailable !== undefined) updateData["availability.isAvailable"] = isAvailable;
  
  const doctor = await User.findByIdAndUpdate(
    req.user.id,
    updateData,
    { new: true, runValidators: true }
  );
  
  res.status(200).json({
    success: true,
    message: "Availability updated successfully",
    doctor,
  });
});

// Get doctor availability
export const getDoctorAvailability = catchAsyncErrors(async (req, res, next) => {
  const doctor = await User.findById(req.user.id).select("availability firstName lastName doctorDepartment");
  
  res.status(200).json({
    success: true,
    availability: doctor.availability,
    doctorInfo: {
      name: `${doctor.firstName} ${doctor.lastName}`,
      department: doctor.doctorDepartment
    }
  });
});

// Get available doctors for appointment booking
export const getAvailableDoctors = catchAsyncErrors(async (req, res, next) => {
  // This endpoint is no longer used for filtering by date, but we keep it for potential future use.
  // The frontend now calls /api/v1/user/doctors to get all doctors.
  const doctors = await User.find({ role: "Doctor" });
  res.status(200).json({
    success: true,
    doctors: doctors,
  });
});

// Delete doctor (Admin only)
export const deleteDoctor = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  
  const doctor = await User.findById(id);
  if (!doctor) {
    return next(new ErrorHandler("Doctor not found!", 404));
  }
  
  if (doctor.role !== "Doctor") {
    return next(new ErrorHandler("User is not a doctor!", 400));
  }
  
  // Delete doctor's avatar from cloudinary if exists
  if (doctor.docAvatar && doctor.docAvatar.public_id) {
    try {
      await cloudinary.uploader.destroy(doctor.docAvatar.public_id);
    } catch (error) {
      console.error("Error deleting avatar from cloudinary:", error);
      // Continue with deletion even if cloudinary deletion fails
    }
  }
  
  // Delete all appointments associated with this doctor
  await Appointment.deleteMany({ doctor: id });
  
  // Delete the doctor
  await User.findByIdAndDelete(id);
  
  res.status(200).json({
    success: true,
    message: "Doctor deleted successfully!",
  });
});
