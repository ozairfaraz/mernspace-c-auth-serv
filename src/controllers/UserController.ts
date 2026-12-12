import { type Request, type Response, type NextFunction } from 'express'
import { type Logger } from 'winston'
import { validationResult } from 'express-validator'
import { UserService } from '../services/UserService'
import { Roles } from '../constants'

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
}
