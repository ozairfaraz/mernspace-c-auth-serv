import 'reflect-metadata'

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'

import { HttpError } from 'http-errors'
import logger from './config/logger'
import authRouter from './routes/auth'
import tenantRouter from './routes/tenant'
import userRouter from './routes/user'
import cookieParser from 'cookie-parser'
import path from 'path'
import cors from 'cors'

const app = express()

app.use(
  express.static(path.join(__dirname, '..', 'public'), { dotfiles: 'allow' }),
)
app.use(express.json())
app.use(cookieParser())
app.use(
  cors({
    // TODO: move to .env file
    origin: ['http://localhost:5173'],
    credentials: true,
  }),
)

app.get('/', (_req: Request, res: Response): void => {
  res.send('server is running healthy')
})

app.use('/auth', authRouter)
app.use('/tenants', tenantRouter)
app.use('/users', userRouter)

// Global error handler
app.use(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  (err: HttpError, _req: Request, res: Response, _next: NextFunction): void => {
    logger.error(err.message)
    const statusCode = err.statusCode || err.status || 500

    res.status(statusCode).json({
      errors: [
        {
          type: err.name,
          message: err.message,
          path: '',
          location: '',
        },
      ],
    })
  },
)

export default app
