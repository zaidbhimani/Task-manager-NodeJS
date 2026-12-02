import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";

export const protect = (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return next(new AppError("Please login first", 401));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      id: decoded.userId,
    };

    next();
  } catch (error) {
    next(new AppError("Invalid or expired token", 401));
  }
};