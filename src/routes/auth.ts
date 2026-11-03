import express, { Request, Response } from 'express'
import { AuthController } from '../controllers/AuthController'

const authRouter = express.Router()

const authController = new AuthController()

authRouter.post('/register', (req: Request, res: Response): void => {
  authController.register(req, res)
})

export default authRouter
