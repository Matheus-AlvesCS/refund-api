import type { ErrorRequestHandler } from "express"

import { AppError } from "../utils/app-error"
import { ZodError } from "zod"

export const errorHandler: ErrorRequestHandler = (
  error,
  request,
  response,
  _,
) => {
  if (error instanceof AppError) {
    return response.status(error.statusCode).json({ message: error.message })
  } else if (error instanceof ZodError) {
    return response
      .status(400)
      .json({ message: "Validation error", issues: error.issues })
  }

  return response
    .status(500)
    .json({ message: error.message ?? "Internal server error" })
}
