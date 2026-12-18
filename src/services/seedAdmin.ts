import { type DataSource } from 'typeorm'
import { Config } from '../config'
import bcrypt from 'bcrypt'
import { User } from '../entity/User'
import { Roles } from '../constants'
import logger from '../config/logger'

export async function ensureDefaultAdmin(dataSource: DataSource) {
  if (!Config.ADMIN_EMAIL || !Config.ADMIN_PASSWORD) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set')
  }

  const passHash = await bcrypt.hash(Config.ADMIN_PASSWORD, 10)

  const result = await dataSource
    .getRepository(User)
    .createQueryBuilder()
    .insert()
    .into(User)
    .values({
      firstName: Config.ADMIN_FIRST_NAME ?? 'Super',
      lastName: Config.ADMIN_LAST_NAME ?? 'Admin',
      email: Config.ADMIN_EMAIL,
      password: passHash,
      role: Roles.ADMIN,
    })
    .orIgnore()
    .returning(['id'])
    .execute()

  logger.info('Default admin check complete', {
    created: result.identifiers.length > 0,
  })
}
