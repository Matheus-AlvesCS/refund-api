import type { StringValue } from "ms"

export const authConfig = {
  jwt: {
    secret: "algumacoisa",
    expiresIn: "1d" as StringValue,
  },
}
