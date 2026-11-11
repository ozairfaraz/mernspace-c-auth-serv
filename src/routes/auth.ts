import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express'
import { AppDataSource } from '../config/data-source'
import logger from '../config/logger'
import { AuthController } from '../controllers/AuthController'
import { User } from '../entity/User'
import { UserService } from '../services/UserService'
import registerValidator from '../validators/register-validator'

const authRouter = express.Router()

const userRepository = AppDataSource.getRepository(User)
const userService = new UserService(userRepository)
const authController = new AuthController(userService, logger)

authRouter.post(
  '/register',
  registerValidator,
  (req: Request, res: Response, next: NextFunction): void => {
    authController.register(req, res, next)
  },
)

export default authRouter
