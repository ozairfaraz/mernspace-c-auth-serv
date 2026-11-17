import path from 'path'
import fs from 'fs'
import { type Response, type NextFunction } from 'express'
import { type RegisterUserRequest } from '../types'
import { type UserService } from '../services/UserService'
import { type Logger } from 'winston'
import { validationResult } from 'express-validator'
import { sign, type JwtPayload } from 'jsonwebtoken'
import createHttpError from 'http-errors'
import { Config } from '../config'

export class AuthController {
  constructor(
    private userService: UserService,
    private logger: Logger,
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

      let privateKey: Buffer

      try {
        privateKey = fs.readFileSync(
          path.join(__dirname, '../../certs/privateKey.pem'),
        )
      } catch {
        const err = createHttpError(500, 'Error in reading the private key')
        next(err)
        return
      }

      const payload: JwtPayload = {
        sub: String(user.id),
        role: user.role,
      }

      const acessToken = sign(payload, privateKey, {
        algorithm: 'RS256',
        expiresIn: '1h',
        issuer: 'auth-service',
      })

      const refreshToken = sign(payload, Config.REFRESH_TOKEN_SECRET!, {
        algorithm: 'HS256',
        expiresIn: '1y',
        issuer: 'auth-service',
      })

      res.cookie('accessToken', acessToken, {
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
