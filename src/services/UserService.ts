import bcrypt from 'bcrypt'
import createHttpError from 'http-errors'
import { type Repository } from 'typeorm'
import { User } from '../entity/User'
import { type UserData } from '../types'

export class UserService {
  constructor(private userRepository: Repository<User>) {}
  async create({
    firstName,
    lastName,
    email,
    password,
    role,
    tenantId,
  }: UserData) {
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
        role,
        tenant: tenantId ? { id: tenantId } : undefined,
      })
    } catch {
      const err = createHttpError(
        500,
        'Failed to store the data in the database',
      )
      throw err
    }
  }

  async findByEmailWithPassword(email: string) {
    return await this.userRepository.findOne({
      where: {
        email: email,
      },
      select: ['password', 'email', 'id', 'firstName', 'lastName', 'role'],
    })
  }

  async findById(id: number) {
    return await this.userRepository.findOne({
      where: {
        id,
      },
    })
  }

  async getAll() {
    return await this.userRepository.find()
  }

  async patchOneById(
    userId: number,
    data: Partial<UserData> & { tenantId?: number },
  ) {
    const user = await this.userRepository.findOneBy({ id: userId })
    if (!user) return null
    if (data.firstName !== undefined) user.firstName = data.firstName
    if (data.lastName !== undefined) user.lastName = data.lastName
    if (data.email !== undefined) user.email = data.email
    if (data.password) user.password = await bcrypt.hash(data.password, 10)
    if (data.tenantId) user.tenant = { id: data.tenantId } as User['tenant']
    return await this.userRepository.save(user)
  }

  async deleteOneById(userId: number) {
    return await this.userRepository.delete({ id: userId })
  }
}
