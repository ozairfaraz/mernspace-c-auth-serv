import createHttpError from 'http-errors'
import { User } from '../entity/User'
import { type UserData } from '../types'
import { type Repository } from 'typeorm'

export class UserService {
  constructor(private userRepository: Repository<User>) {}
  async create({ firstName, lastName, email, password }: UserData) {
    try {
      return await this.userRepository.save({
        firstName,
        lastName,
        email,
        password,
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
