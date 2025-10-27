import { User } from "../models/userSchema.js";
import { catchAsyncErrors } from "./catchAsyncErrors.js";
import ErrorHandler from "./error.js";
import jwt from "jsonwebtoken";

const authenticate = (token, role, res, next) => {
  jwt.verify(token, process.env.JWT_SECRET_KEY, async (err, decoded) => {
    if (err) {
      return next(new ErrorHandler(`${role} not authenticated`, 401));
    }
    const user = await User.findById(decoded.id);
    if (!user || user.role !== role) {
      return next(new ErrorHandler(`${role} not found or role mismatch`, 404));
    }
    req.user = user;
    next();
  });
};

export const isAdminAuthenticated = catchAsyncErrors(async (req, res, next) => {
  const token = req.cookies.adminToken;
  if (!token) {
    return next(new ErrorHandler("Admin not authenticated", 401));
  }
  authenticate(token, "Admin", res, next);
});

export const isPatientAuthenticated = catchAsyncErrors(async (req, res, next) => {
  const token = req.cookies.patientToken;
  if (!token) {
    return next(new ErrorHandler("Patient not authenticated", 401));
  }
  authenticate(token, "Patient", res, next);
});

export const isDoctorAuthenticated = catchAsyncErrors(async (req, res, next) => {
  const token = req.cookies.doctorToken;
  if (!token) {
    return next(new ErrorHandler("Doctor not authenticated", 401));
  }
  authenticate(token, "Doctor", res, next);
});

export const isUserAuthenticated = catchAsyncErrors(async (req, res, next) => {
  const adminToken = req.cookies.adminToken;
  const patientToken = req.cookies.patientToken;
  const doctorToken = req.cookies.doctorToken;

  if (adminToken) {
    return authenticate(adminToken, "Admin", res, next);
  } else if (patientToken) {
    return authenticate(patientToken, "Patient", res, next);
  } else if (doctorToken) {
    return authenticate(doctorToken, "Doctor", res, next);
  } else {
    return next(new ErrorHandler("User not authenticated", 401));
  }
});