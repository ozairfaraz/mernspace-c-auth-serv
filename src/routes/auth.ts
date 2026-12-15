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
import authenticate from '../middlewares/authenticate'
import { authRequest } from '../types'
import validateRefreshToken from '../middlewares/validateRefreshToken'
import parseRefreshToken from '../middlewares/parseRefreshToken'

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
  (req: Request, res: Response, next: NextFunction) => {
    return authController.register(req, res, next)
  },
)

authRouter.post(
  '/login',
  loginValidator,
  (req: Request, res: Response, next: NextFunction) => {
    return authController.login(req, res, next)
  },
)

authRouter.get('/self', authenticate, (req: Request, res: Response) => {
  return authController.self(req as authRequest, res)
})

authRouter.post(
  '/refresh',
  validateRefreshToken,
  (req: Request, res: Response, next: NextFunction) => {
    return authController.refresh(req as authRequest, res, next)
  },
)

authRouter.post(
  '/logout',
  authenticate,
  parseRefreshToken,
  (req: Request, res: Response, next: NextFunction) => {
    return authController.logout(req as authRequest, res, next)
  },
)

export default authRouter
