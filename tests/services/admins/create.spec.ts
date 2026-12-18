import { DataSource } from 'typeorm'
import { AppDataSource } from '../../../src/config/data-source'
import createJWKSMock from 'mock-jwks'
// import { User } from '../../src/entity/User'
import { User } from '../../../src/entity/User'
import { ensureDefaultAdmin } from '../../../src/services/seedAdmin'
import { Config } from '../../../src/config'

describe('default admin creation', () => {
  let connection: DataSource
  let jwks: ReturnType<typeof createJWKSMock>

  beforeAll(async () => {
    jwks = createJWKSMock('http://localhost:3000')
    connection = await AppDataSource.initialize()
  })

  beforeEach(async () => {
    //Truncate Database
    // await truncateTables(connection)
    jwks.start()
    await connection.dropDatabase()
    await connection.synchronize()
  })

  afterEach(() => {
    jwks.stop()
  })

  afterAll(async () => {
    if (connection) await connection.destroy()
  })

  describe('Given all fields', () => {
    it('should create a default admin', async () => {
      await ensureDefaultAdmin(connection)
      const userRepo = connection.getRepository(User)
      const adminUser = await userRepo.findOneBy({ lastName: 'Admin' })
      expect(adminUser?.lastName).toBe('Admin')
    })
    it('should not create a default admin on different auth container instance', async () => {
      await ensureDefaultAdmin(connection)
      await ensureDefaultAdmin(connection)
      const userRepo = connection.getRepository(User)
      const adminUsers = await userRepo.findBy({ email: Config.ADMIN_EMAIL })
      expect(adminUsers).toHaveLength(1)
    })
    it('should throw if admin credentials are missing', async () => {
      const originalEmail = Config.ADMIN_EMAIL
      const originalPassword = Config.ADMIN_PASSWORD
      Config.ADMIN_EMAIL = undefined

      try {
        await expect(ensureDefaultAdmin(connection)).rejects.toThrow(
          'ADMIN_EMAIL and ADMIN_PASSWORD must be set',
        )
      } finally {
        Config.ADMIN_EMAIL = originalEmail // always restore!
        Config.ADMIN_PASSWORD = originalPassword
      }
    })
  })

  // describe.skip('Missing fields', () => {})
})
