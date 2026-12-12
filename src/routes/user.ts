import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express'
import { UserController } from '../controllers/UserController'
import authenticate from '../middlewares/authenticate'
import { canAccess } from '../middlewares/canAccess'
import { Roles } from '../constants'
import managerCreateValidator from '../validators/manager-create-validator'
import { UserService } from '../services/UserService'
import { AppDataSource } from '../config/data-source'
import { User } from '../entity/User'
import logger from '../config/logger'

const router = express.Router()

const userRepository = AppDataSource.getRepository(User)
const userService = new UserService(userRepository)
const userController = new UserController(userService, logger)

router.post(
  '/',
  authenticate,
  canAccess([Roles.ADMIN]),
  managerCreateValidator,
  (req: Request, res: Response, next: NextFunction) => {
    userController.create(req, res, next)
  },
)

export default router
