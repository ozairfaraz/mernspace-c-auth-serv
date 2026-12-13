import { type Response, type NextFunction } from 'express'
import { type authRequest, type RegisterUserRequest } from '../types'
import { type UserService } from '../services/UserService'
import { type Logger } from 'winston'
import { validationResult } from 'express-validator'
import { type JwtPayload } from 'jsonwebtoken'
import { TokenService } from '../services/TokenService'
import createHttpError from 'http-errors'
import { CredentialService } from '../services/CredentialService'
import { Roles } from '../constants'

export class AuthController {
  constructor(
    private userService: UserService,
    private logger: Logger,
    private tokenService: TokenService,
    private credentialService: CredentialService,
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
        role: Roles.CUSTOMER,
      })
      this.logger.info('User has been registered', { id: user.id })

      const payload: JwtPayload = {
        sub: String(user.id),
        role: user.role,
      }

      const accessToken = this.tokenService.generateAccessToken(payload)

      // Persist the refreshToken

      const newRefreshToken = await this.tokenService.persistRefreshToken(user)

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
        message: 'User registered successfully',
      })
    } catch (err) {
      next(err)
    }
  }

  async login(req: RegisterUserRequest, res: Response, next: NextFunction) {
    // Validating fields
    const result = validationResult(req)
    if (!result.isEmpty()) {
      return res.status(400).json({ errors: result.array() })
    }

    const { email, password } = req.body

    this.logger.debug('New request to login a user', {
      email,
      password: '******',
    })
    try {
      // Check if username(email) exists in database
      const user = await this.userService.findByEmailWithPassword(email)
      if (!user) {
        const err = createHttpError(400, 'Email or password does not match')
        next(err)
        return
      }

      // Check if password matches
      const matchPassword = await this.credentialService.comparePassword(
        password,
        user.password,
      )
      if (!matchPassword) {
        const err = createHttpError(400, 'Email or password does not match')
        next(err)
        return
      }

      const payload: JwtPayload = {
        sub: String(user.id),
        role: user.role,
      }

      const accessToken = this.tokenService.generateAccessToken(payload)

      // Persist the refreshToken

      const newRefreshToken = await this.tokenService.persistRefreshToken(user)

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

      this.logger.info('User has been logged in', { id: user.id })
      res.json({
        id: user.id,
        message: 'User logged in successfully!',
      })
    } catch (err) {
      next(err)
      return
    }
  }

  async self(req: authRequest, res: Response) {
    // token req.auth.sub
    const user = await this.userService.findById(Number(req.auth.sub))
    res.json({ ...user, password: undefined })
  }

  async refresh(req: authRequest, res: Response, next: NextFunction) {
    try {
      const payload: JwtPayload = {
        sub: String(req.auth.sub),
        role: req.auth.role,
      }

      const accessToken = this.tokenService.generateAccessToken(payload)

      const user = await this.userService.findById(Number(req.auth.sub))

      if (!user) {
        const err = createHttpError(
          400,
          'user with this token could not be found',
        )
        next(err)
        return
      }

      // Persist the refreshToken
      const newRefreshToken = await this.tokenService.persistRefreshToken(user)

      // Delete the old refreshToken
      await this.tokenService.deleteRefreshToken(Number(req.auth.id))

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

      this.logger.info('User tokens have been refreshed', { id: user.id })
      res.json({
        id: user.id,
        message: 'User tokens have been refreshed',
      })
    } catch (err) {
      next(err)
      return
    }
  }

  async logout(req: authRequest, res: Response, next: NextFunction) {
    try {
      await this.tokenService.deleteRefreshToken(Number(req.auth.id))

      this.logger.info('refreshToken has been deleted', { id: req.auth.id })
      this.logger.info('user has been logged out', { id: req.auth.sub })

      res.clearCookie('accessToken')
      res.clearCookie('refreshToken')
      res.json({})
    } catch (err) {
      next(err)
      return
    }
  }
}
