import { type Request, type Response, type NextFunction } from 'express'
import { type Logger } from 'winston'
import { validationResult } from 'express-validator'
import { UserService } from '../services/UserService'
import { Roles } from '../constants'
import createHttpError from 'http-errors'

export class UserController {
  constructor(
    private userService: UserService,
    private logger: Logger,
  ) {}

  async create(req: Request, res: Response, next: NextFunction) {
    // Validating fields
    const result = validationResult(req)
    if (!result.isEmpty()) {
      return res.status(400).json({ errors: result.array() })
    }

    try {
      const { firstName, lastName, email, password } = req.body
      const user = await this.userService.create({
        firstName,
        lastName,
        email,
        password,
        role: Roles.MANAGER,
      })
      res.status(201).json({ id: user.id })
    } catch (err) {
      next(err)
      return
    }
  }

  async getAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const users = await this.userService.getAll()
      res.json(users)
    } catch (err) {
      next(err)
      return
    }
  }

  async getOneById(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params
      const users = await this.userService.findById(Number(userId))
      res.json(users)
    } catch (err) {
      next(err)
      return
    }
  }

  async patchOneById(req: Request, res: Response, next: NextFunction) {
    // Validating fields
    const result = validationResult(req)
    if (!result.isEmpty()) {
      return res.status(400).json({ errors: result.array() })
    }

    const userId = Number(req.params.userId)
    if (!userId || userId <= 0) {
      next(createHttpError(400, 'Invalid user id'))
      return
    }

    try {
      const user = await this.userService.patchOneById(userId, req.body)
      if (!user) {
        next(createHttpError(404, 'user not found'))
        return
      }
      this.logger.info('user has been updated', { id: userId })
      res.status(200).json(user)
    } catch (err) {
      next(err)
      return
    }
  }

  async deleteOneById(req: Request, res: Response, next: NextFunction) {
    const userId = Number(req.params.userId)
    if (!userId || userId <= 0) {
      next(createHttpError(400, 'Invalid user id'))
      return
    }

    try {
      const user = await this.userService.deleteOneById(userId)
      if (!user.affected) {
        next(createHttpError(404, 'user not found'))
        return
      }
      this.logger.info('user has been deleted', { id: userId })
      res.status(200).json({ id: userId, message: 'user deleted successfully' })
    } catch (err) {
      next(err)
      return
    }
  }
}
