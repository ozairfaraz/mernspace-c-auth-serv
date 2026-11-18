import { type Response, type NextFunction } from 'express'
import { type RegisterUserRequest } from '../types'
import { type UserService } from '../services/UserService'
import { type Logger } from 'winston'
import { validationResult } from 'express-validator'
import { type JwtPayload } from 'jsonwebtoken'
import { AppDataSource } from '../config/data-source'
import { RefreshToken } from '../entity/RefreshToken'
import { TokenService } from '../services/TokenService'

export class AuthController {
  constructor(
    private userService: UserService,
    private logger: Logger,
    private tokenService: TokenService,
  ) {}

  async register(req: RegisterUserRequest, res: Response, next: NextFunction) {
    // Validating fields
    const result = validationResult(req)
    if (!result.isEmpty()) {
      return res.status(400).json({ errors: result.array() })
    }

    const { firstName, lastName, email, password } = req.body

    this.logger.debug('New request to register a user', {
      firstName,
      lastName,
      email,
      password: '******',
    })
    try {
      const user = await this.userService.create({
        firstName,
        lastName,
        email,
        password,
      })
      this.logger.info('User has been registered', { id: user.id })

      const payload: JwtPayload = {
        sub: String(user.id),
        role: user.role,
      }

      const accessToken = this.tokenService.generateAccessToken(payload)

      // Persist the refreshToken
      const MS_IN_A_YEAR = 1000 * 60 * 60 * 24 * 365 // TODO: make a function so it also includes leap year
      const refreshTokenRepository = AppDataSource.getRepository(RefreshToken)
      const newRefreshToken = await refreshTokenRepository.save({
        user: user,
        expiresAt: new Date(Date.now() + MS_IN_A_YEAR),
      })

      // const refreshToken = sign(payload, Config.REFRESH_TOKEN_SECRET!, {
      //   algorithm: 'HS256',
      //   expiresIn: '1y',
      //   issuer: 'auth-service',
      //   jwtid: String(newRefreshToken.id),
      // })
      const refreshToken = this.tokenService.generateRefreshToken({
        ...payload,
        id: newRefreshToken.id,
      })

      res.cookie('accessToken', accessToken, {
        domain: 'localhost',
        sameSite: 'strict',
        maxAge: 1000 * 60 * 60, // 1 hour
        httpOnly: true,
      })

      res.cookie('refreshToken', refreshToken, {
        domain: 'localhost',
        sameSite: 'strict',
        maxAge: 1000 * 60 * 60 * 24 * 365, // 1 yaer
        httpOnly: true,
      })

      res.status(201).json({
        id: user.id,
      })
    } catch (err) {
      next(err)
    }
  }
}
