import type { Request, Response } from "express"

import z from "zod"
import { hash } from "bcrypt"

import { prisma } from "../database/prisma"
import { AppError } from "../utils/app-error"

export class UsersController {
  async create(request: Request, response: Response) {
    const bodySchema = z.object({
      name: z.string().trim().min(3),
      email: z.email().trim(),
      password: z.string().trim().min(6),
      role: z.enum(["employee", "manager"]).default("employee"),
    })

    const { name, email, password, role } = bodySchema.parse(request.body)

    const existingUser = await prisma.user.findUnique({ where: { email } })

    if (existingUser) {
      throw new AppError("This e-mail is already in use")
    }

    const passwordHash = await hash(password, 8)

    await prisma.user.create({
      data: {
        name,
        email,
        password: passwordHash,
        role,
      },
    })

    return response.status(201).json()
  }
}
