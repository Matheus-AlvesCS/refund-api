import express from "express"
import cors from "cors"

import { errorHandler } from "./middlewares/error-handler"

const app = express()

app.use(cors())
app.use(express.json())

app.use(errorHandler)

export { app }
