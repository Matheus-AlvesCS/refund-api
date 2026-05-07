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

  async index(request: Request, response: Response) {
    const querySchema = z.object({
      name: z.string().optional().default(""),
      page: z.coerce.number().optional().default(1),
      perPage: z.coerce.number().optional().default(10),
    })

    const { name, page, perPage } = querySchema.parse(request.query)

    const skip = (page - 1) * perPage

    const allRefunds = await prisma.refund.findMany({
      skip,
      take: perPage,
      where: {
        user: {
          name: {
            contains: name.trim(),
          },
        },
      },
      orderBy: { createdAt: "desc" },
      omit: {
        userId: true,
      },
      include: {
        user: {
          omit: {
            password: true,
          },
        },
      },
    })

    const totalRecords = await prisma.refund.count({
      where: {
        user: {
          name: {
            contains: name.trim(),
          },
        },
      },
    })

    const totalPages = Math.ceil(totalRecords / perPage)

    return response.json({
      allRefunds,
      pagination: {
        page,
        perPage,
        totalRecords,
        totalPages: totalPages > 0 ? totalPages : 1,
      },
    })
  }

  async show(request: Request, response: Response) {
    const paramsSchema = z.object({
      id: z.uuid(),
    })

    const { id } = paramsSchema.parse(request.params)

    const refund = await prisma.refund.findUnique({
      where: { id },
      include: { user: { omit: { password: true } } },
    })

    if (
      refund?.userId !== request.user?.user_id &&
      request.user?.role !== "manager"
    ) {
      throw new AppError("Unauthorized to view this refund", 401)
    }

    return response.json(refund)
  }
}
