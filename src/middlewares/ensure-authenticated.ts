import type { Request, Response, NextFunction } from "express"

import jwt from "jsonwebtoken"

import { AppError } from "../utils/app-error"
import { authConfig } from "../configs/auth-config"

interface ITokenPayload {
  role: string
  sub: string
}

export function ensureAuthenticated(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const authHeader = request.headers.authorization

    if (!authHeader) {
      throw new AppError("JWT token not provided")
    }

    const [, token] = authHeader.split(" ")
    const { secret } = authConfig.jwt

    const { role, sub: user_id } = jwt.verify(token, secret) as ITokenPayload

    request.user = {
      user_id,
      role,
    }

    return next()
  } catch (error) {
    throw new AppError("Invalid JWT token")
  }
}
