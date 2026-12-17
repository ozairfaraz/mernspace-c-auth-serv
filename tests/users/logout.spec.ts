import { DataSource } from 'typeorm'
import { AppDataSource } from '../../src/config/data-source'
import app from '../../src/app'
import request from 'supertest'
import createJWKSMock from 'mock-jwks'
import { sign } from 'jsonwebtoken'
import { Config } from '../../src/config'
import { User } from '../../src/entity/User'
import { RefreshToken } from '../../src/entity/RefreshToken'
import { Roles } from '../../src/constants'

describe('POST /auth/logout', () => {
  let connection: DataSource
  let jwks: ReturnType<typeof createJWKSMock>

  beforeAll(async () => {
    jwks = createJWKSMock('http://localhost:3000')
    connection = await AppDataSource.initialize()
  })

  beforeEach(async () => {
    // Truncate Database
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
    it('should log out the user and delete the refresh token', async () => {
      // AAA concept
      // ARRANGE
      const userRepository = connection.getRepository(User)
      const user = await userRepository.save({
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'lel5@gmail.com',
        password: 'jelly',
        role: Roles.CUSTOMER,
      })

      const refreshTokenRepository = connection.getRepository(RefreshToken)
      const storedToken = await refreshTokenRepository.save({
        user,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365),
      })

      const accessToken = jwks.token({
        sub: String(user.id),
        role: user.role,
      })
      const refreshToken = sign(
        {
          sub: String(user.id),
          id: String(storedToken.id),
          role: user.role,
        },
        Config.REFRESH_TOKEN_SECRET!,
        { algorithm: 'HS256', expiresIn: '1y' },
      )

      // ACT
      const response = await request(app)
        .post('/auth/logout')
        .set('Cookie', [
          `accessToken=${accessToken}`,
          `refreshToken=${refreshToken}`,
        ])
        .send()

      // ASSERT
      expect(response.statusCode).toBe(200)
      expect(
        await refreshTokenRepository.findOne({
          where: { id: storedToken.id },
        }),
      ).toBeNull()
    })
  })
})
