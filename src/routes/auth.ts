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
import { TokenService } from '../services/TokenService'
import { RefreshToken } from '../entity/RefreshToken'
import loginValidator from '../validators/login-validator'
import { CredentialService } from '../services/CredentialService'

const authRouter = express.Router()

const userRepository = AppDataSource.getRepository(User)
const userService = new UserService(userRepository)
const refreshTokenRepository = AppDataSource.getRepository(RefreshToken)
const tokenService = new TokenService(refreshTokenRepository)
const credentialService = new CredentialService()
const authController = new AuthController(
  userService,
  logger,
  tokenService,
  credentialService,
)

authRouter.post(
  '/register',
  registerValidator,
  (req: Request, res: Response, next: NextFunction): void => {
    authController.register(req, res, next)
  },
)

authRouter.post(
  '/login',
  loginValidator,
  (req: Request, res: Response, next: NextFunction): void => {
    authController.login(req, res, next)
  },
)

export default authRouter
