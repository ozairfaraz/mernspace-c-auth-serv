import { User } from '../entity/User'
import { type UserData } from '../types'
import { type Repository } from 'typeorm'

export class UserService {
  constructor(private userRepository: Repository<User>) {}
  async create({ firstName, lastName, email, password }: UserData) {
    await this.userRepository.save({ firstName, lastName, email, password })
  }
}
