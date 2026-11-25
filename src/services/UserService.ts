import bcrypt from 'bcrypt'
import createHttpError from 'http-errors'
import { type Repository } from 'typeorm'
import { Roles } from '../constants'
import { User } from '../entity/User'
import { type UserData } from '../types'

export class UserService {
  constructor(private userRepository: Repository<User>) {}
  async create({ firstName, lastName, email, password }: UserData) {
    const user = await this.userRepository.findOne({ where: { email: email } })
    if (user) {
      const err = createHttpError(400, 'email already exists!')
      throw err
    }
    // Hash the password
    const saltRounds = 10
    const hashedPassword = await bcrypt.hash(password, saltRounds)
    try {
      return await this.userRepository.save({
        firstName,
        lastName,
        email,
        password: hashedPassword,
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

  async findByEmail(email: string) {
    return await this.userRepository.findOne({
      where: {
        email: email,
      },
    })
  }

  async findById(id: number) {
    return await this.userRepository.findOne({
      where: {
        id,
      },
    })
  }
}
