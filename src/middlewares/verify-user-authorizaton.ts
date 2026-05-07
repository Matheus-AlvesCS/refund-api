import type { Request, Response, NextFunction } from "express"

import { AppError } from "../utils/app-error"

export function verifyUserAuthorization(authorizatedRoles: string[]) {
  return (request: Request, response: Response, next: NextFunction) => {
    if (!request.user || !authorizatedRoles.includes(request.user.role)) {
      throw new AppError("Unauthorized", 401)
    }

    return next()
  }
}
