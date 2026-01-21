import { NextFunction, Request, Response } from "express";
import { Prisma } from "../../generated/prisma/client";

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Default values
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error!";
  
  // Create a structured error details for development
  let errorDetails = {
    message: err.message,
    statusCode: statusCode,
    ...err // Spread other custom properties if any
  };

  // 1. Handle Prisma Client Validation Errors
  if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400;
    message = "Data Validation Error: Please check required fields and data types.";
  }
  // 2. Handle Prisma Known Request Errors
  else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      statusCode = 400;
      message = "Duplicate Key Error: A record with this value already exists.";
    } else if (err.code === "P2025") {
      statusCode = 404;
      message = "Record Not Found: The record you are looking for does not exist.";
    } else if (err.code === "P2003") {
      statusCode = 400;
      message = "Foreign Key Constraint: A related record was not found.";
    }
  }

  // Final Response Format
  return res.status(statusCode).json({
    success: false,
    message,
    errorDetails: process.env.NODE_ENV === "development" ? errorDetails : undefined,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
};

export default globalErrorHandler;