import { User } from "../models/userSchema.js";
import { catchAsyncErrors } from "./catchAsyncErrors.js";
import ErrorHandler from "./error.js";
import jwt from "jsonwebtoken";

export const isUserAuthenticated = (...allowedRoles) => {
  return catchAsyncErrors(async (req, res, next) => {
    const { adminToken, patientToken, doctorToken } = req.cookies;
    let token;
    let userRole;

    if (adminToken) {
      token = adminToken;
      userRole = "Admin";
    } else if (patientToken) {
      token = patientToken;
      userRole = "Patient";
    } else if (doctorToken) {
      token = doctorToken;
      userRole = "Doctor";
    }

    if (!token) {
      return next(new ErrorHandler("User not authenticated.", 401));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
      const user = await User.findById(decoded.id);

      if (!user) {
        return next(new ErrorHandler("User not found.", 404));
      }

      if (user.role !== userRole) {
        return next(new ErrorHandler(`User with role ${user.role} is not authorized for this token.`, 403));
      }

      if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        return next(new ErrorHandler(`${user.role} not authorized for this resource.`, 403));
      }

      req.user = user;
      next();
    } catch (err) {
      return next(new ErrorHandler("User not authenticated due to token error.", 401));
    }
  });
};
