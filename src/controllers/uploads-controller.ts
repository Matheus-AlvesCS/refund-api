import type { Request, Response } from "express"

import z from "zod"

import uploadConfig from "../configs/upload-config"

export class UploadsController {
  async create(request: Request, response: Response) {
    try {
      const fileSchema = z
        .object({
          mimetype: z
            .string()
            .refine(
              (type) => uploadConfig.ACCEPTED_IMAGE_TYPES.includes(type),
              `Invalid image format, accepted formats: ${uploadConfig.ACCEPTED_IMAGE_TYPES}`,
            ),
          filename: z.string().nonempty(),
          size: z
            .number()
            .refine(
              (size) => size <= uploadConfig.MAX_FILE_SIZE,
              `File exceeded the maximum size of ${uploadConfig.MAX_SIZE_MB} MB`,
            ),
        })
        .loose()

      const file = fileSchema.parse(request.file)

      return response.json(file)
    } catch (error) {
      throw error
    }
  }
}
