import type { Request, Response } from "express"

import z from "zod"

import { prisma } from "../database/prisma"
import { AppError } from "../utils/app-error"

const CategoriesEnum = z.enum([
  "food",
  "transport",
  "services",
  "accommodation",
  "others",
])

export class RefundsController {
  async create(request: Request, response: Response) {
    const bodySchema = z.object({
      name: z.string().trim().nonempty(),
      amount: z.number().positive(),
      category: CategoriesEnum,
      filename: z.string().min(15),
    })

    const { amount, category, filename, name } = bodySchema.parse(request.body)

    if (!request.user) {
      throw new AppError("Unauthorized", 401)
    }

    const refund = await prisma.refund.create({
      data: {
        name,
        amount,
        category,
        filename,
        userId: request.user.user_id,
      },
    })

    return response.status(201).json({ refund })
  }
}
