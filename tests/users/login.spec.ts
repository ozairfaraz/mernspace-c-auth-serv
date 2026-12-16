import { DataSource } from 'typeorm'
import { AppDataSource } from '../../src/config/data-source'
import app from '../../src/app'
import request from 'supertest'
import { RefreshToken } from '../../src/entity/RefreshToken'

describe('POST /auth/login', () => {
  let connection: DataSource

  beforeAll(async () => {
    connection = await AppDataSource.initialize()
  })

  beforeEach(async () => {
    //Truncate Database
    // await truncateTables(connection)
    await connection.dropDatabase()
    await connection.synchronize()
  })

  afterAll(async () => {
    if (connection) await connection.destroy()
  })

  describe('Given all fields', () => {
    it('should login the user', async () => {
      // AAA concept
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'lel5@gmail.com',
        password: 'jelly',
      }
      await request(app).post('/auth/register').send(userData)
      // ACT
      const responseData = request(app)
        .post('/auth/login')
        .send({ email: userData.email, password: userData.password })
      // ASSERT
      expect((await responseData).statusCode).toBe(200)
    })
    it('should not login on incorrect email', async () => {
      // AAA concept
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'lel5@gmail.com',
        password: 'jelly',
      }
      await request(app).post('/auth/register').send(userData)
      // ACT
      const responseData = request(app)
        .post('/auth/login')
        .send({ email: 'lil5@gmail.com', password: userData.password })
      // ASSERT
      expect((await responseData).statusCode).toBe(400)
    })
    it('should give access and refresh tokens', async () => {
      // AAA concept
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'lel5@gmail.com',
        password: 'jelly',
      }
      await request(app).post('/auth/register').send(userData)
      // ACT
      const responseData = await request(app)
        .post('/auth/login')
        .send({ email: userData.email, password: userData.password })

      interface Headers {
        ['set-cookie']?: string[]
      }

      const cookies = (responseData.headers as Headers)['set-cookie'] ?? []
      let accessToken = null
      let refreshToken = null

      cookies.forEach((cookie) => {
        // [
        //   'acessToken=adfa; Max-Age=3600; Domain=localhost; Path=/; Expires=Mon, 16 Nov 2026 21:28:33 GMT; HttpOnly; SameSite=Strict',
        //   'refreshToken=adfadf; Max-Age=86400; Domain=localhost; Path=/; Expires=Tue, 17 Nov 2026 20:28:33 GMT; HttpOnly; SameSite=Strict'
        // ]
        if (cookie.startsWith('accessToken=')) {
          accessToken = cookie?.split(';')[0]?.split('=')[1]
        }
        if (cookie.startsWith('refreshToken=')) {
          refreshToken = cookie?.split(';')[0]?.split('=')[1]
        }
      })
      // ASSERT
      expect(accessToken).not.toBeNull()
      expect(refreshToken).not.toBeNull()
    })
    it('should store the refresh token in the database', async () => {
      // AAA concept
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'lel5@gmail.com',
        password: 'jelly',
      }
      await request(app).post('/auth/register').send(userData)
      // ACT
      const response = await request(app)
        .post('/auth/login')
        .send({ email: userData.email, password: userData.password })

      // ASSERT
      const refreshTokenRepo = connection.getRepository(RefreshToken)
      // const refreshTokens = await refreshTokenRepo.find()
      // expect(refreshTokens).toHaveLength(1)
      const tokens = await refreshTokenRepo
        .createQueryBuilder('RefreshToken')
        .where('RefreshToken.userId = :userId', {
          userId: (response.body as Record<string, string>).id,
        })
        .getMany()
      expect(tokens).toHaveLength(2)
    })
  })

  describe('Missing fields', () => {
    it('should give statusCode invalid if email or password is missing', async () => {
      // AAA concept
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'lel5@gmail.com',
        password: 'jelly',
      }
      await request(app).post('/auth/register').send(userData)
      // ACT
      const responseData = request(app)
        .post('/auth/login')
        .send({ email: '', password: '' })
      // ASSERT
      expect((await responseData).statusCode).toBe(400)
    })
  })
})
