import createHttpError from 'http-errors'
import { User } from '../entity/User'
import { type UserData } from '../types'
import { type Repository } from 'typeorm'
import { Roles } from '../constants'

export class UserService {
  constructor(private userRepository: Repository<User>) {}
  async create({ firstName, lastName, email, password }: UserData) {
    try {
      return await this.userRepository.save({
        firstName,
        lastName,
        email,
        password,
        role: Roles.CUSTOMER,
      })
    } catch {
      const err = createHttpError(
        500,
        'Failed to store the data in the database',
      )
      throw err
    }
  }
}
