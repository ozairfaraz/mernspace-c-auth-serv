import request from 'supertest'
import app from '../../src/app'
import { DataSource } from 'typeorm'
import { AppDataSource } from '../../src/config/data-source'
import { User } from '../../src/entity/User'
import { RefreshToken } from '../../src/entity/RefreshToken'
import { Roles } from '../../src/constants'
import { isJwt } from '../utils'

describe('POST /auth/register', () => {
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

  describe('given all fiels', () => {
    it('should give 201 status code', async () => {
      // AAA concept
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'farazozair5@gmail.com',
        password: 'jelly',
      }
      // ACT
      const responseData = await request(app)
        .post('/auth/register')
        .send(userData)
      // ASSERT
      expect(responseData.statusCode).toBe(201)
    })
    it('should have json response', async () => {
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'farazozair5@gmail.com',
        password: 'jelly',
      }
      // ACT
      const responseData = await request(app)
        .post('/auth/register')
        .send(userData)
      // ASSERT
      expect(
        (responseData.headers as Record<string, string>)['content-type'],
      ).toEqual(expect.stringContaining('json'))
    })
    it('should persist the user in the database', async () => {
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'farazozair5@gmail.com',
        password: 'jelly',
      }
      // ACT
      await request(app).post('/auth/register').send(userData)
      // ASSERT
      // const userRepository =
      const userRepository = connection.getRepository(User)
      const users = await userRepository.find()
      expect(users).toHaveLength(1)
      expect(users[0]?.firstName).toBe(userData.firstName)
      expect(users[0]?.lastName).toBe(userData.lastName)
      expect(users[0]?.email).toBe(userData.email)
    })
    it('should return an id of the created user', async () => {
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'farazozair5@gmail.com',
        password: 'jelly',
      }
      // ACT
      await request(app).post('/auth/register').send(userData)
      // ASSERT
      // const userRepository =
      const userRepository = connection.getRepository(User)
      const users = await userRepository.find()
      expect(users[0]?.id).toBeDefined()
    })
    it('should assign a customer role', async () => {
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'farazozair5@gmail.com',
        password: 'jelly',
      }
      // ACT
      await request(app).post('/auth/register').send(userData)
      // ASSERT
      // const userRepository =
      const userRepository = connection.getRepository(User)
      const users = await userRepository.find()
      expect(users[0]).toHaveProperty('role')
      expect(users[0]?.role).toBe(Roles.CUSTOMER)
    })
    it('should store the hashed password in the database', async () => {
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'farazozair5@gmail.com',
        password: 'jelly',
      }
      // ACT
      await request(app).post('/auth/register').send(userData)
      // ASSERT
      const userRepository = connection.getRepository(User)
      const users = await userRepository.find({ select: ['password'] })
      expect(users[0]?.password).not.toBe(userData.password)
      expect(users[0]?.password).toHaveLength(60)
      expect(users[0]?.password).toMatch(/^\$2b\$\d+\$/)
    })
    it('should return statusCode 400 if email already exits', async () => {
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'farazozair5@gmail.com',
        password: 'jelly',
      }
      const userRepository = connection.getRepository(User)
      await userRepository.save({ ...userData, role: Roles.CUSTOMER })
      // ACT
      const response = await request(app).post('/auth/register').send(userData)
      const users = await userRepository.find()
      // ASSERT
      expect(response.statusCode).toBe(400)
      expect(users).toHaveLength(1)
    })
    it('should return the access token and refresh token inside a cookie', async () => {
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'farazozair5@gmail.com',
        password: 'jelly',
      }
      // ACT
      const response = await request(app).post('/auth/register').send(userData)
      // ASSERT
      interface Headers {
        ['set-cookie']?: string[]
      }
      let accessToken = null
      let refreshToken = null
      const cookies = (response.headers as Headers)['set-cookie'] ?? []
      // console.log(response.headers['set-cookie'])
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
      expect(accessToken).not.toBeNull()
      expect(refreshToken).not.toBeNull()

      expect(isJwt(accessToken)).toBeTruthy()
      // console.log(accessToken)
      expect(isJwt(refreshToken)).toBeTruthy()
    })
    it('should store the refresh token in the database', async () => {
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'farazozair5@gmail.com',
        password: 'jelly',
      }
      // ACT
      const response = await request(app).post('/auth/register').send(userData)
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
      expect(tokens).toHaveLength(1)
    })
  })
  describe('missing fields', () => {
    it('should return 400 statusCode if email field is missing', async () => {
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: '',
        password: 'jelly',
      }
      // ACT
      const response = await request(app).post('/auth/register').send(userData)
      // ASSERT
      expect(response.statusCode).toBe(400)
      const userRepository = connection.getRepository(User)
      const users = await userRepository.find()
      expect(users).toHaveLength(0)
    })
    it('should return 400 statusCode if firstName is missing', async () => {
      // ARRANGE
      const userData = {
        firstName: '',
        lastName: 'Ozair',
        email: 'farazozair5@gmail.com',
        password: 'jelly',
      }
      // ACT
      const response = await request(app).post('/auth/register').send(userData)
      // ASSERT
      expect(response.statusCode).toBe(400)
      const userRepository = connection.getRepository(User)
      const users = await userRepository.find()
      expect(users).toHaveLength(0)
    })
    it('should return 400 statusCode if lastName is missing', async () => {
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: '',
        email: 'farazozair5@gmail.com',
        password: 'jelly',
      }
      // ACT
      const response = await request(app).post('/auth/register').send(userData)
      // ASSERT
      expect(response.statusCode).toBe(400)
      const userRepository = connection.getRepository(User)
      const users = await userRepository.find()
      expect(users).toHaveLength(0)
    })
    it('should return 400 statusCode if password is missing', async () => {
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'farazozair5@gmail.com',
        password: '',
      }
      // ACT
      const response = await request(app).post('/auth/register').send(userData)
      // ASSERT
      expect(response.statusCode).toBe(400)
      const userRepository = connection.getRepository(User)
      const users = await userRepository.find()
      expect(users).toHaveLength(0)
    })
  })
  describe('Fields are not in proper format', () => {
    it('should trim the email field value', async () => {
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: ' farazozair5@gmail.com ',
        password: 'jelly',
        role: Roles.CUSTOMER,
      }
      const userRepository = connection.getRepository(User)
      // ACT
      await request(app).post('/auth/register').send(userData)
      const users = await userRepository.find()
      // ASSERT
      const user = users[0]
      expect(user?.email).toBe('farazozair5@gmail.com')
    })
    it('should return 400 statusCode if email is invalid', async () => {
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'jel@key@..p.com',
        password: 'jelly',
        role: Roles.CUSTOMER,
      }
      // ACT
      const response = await request(app).post('/auth/register').send(userData)
      // ASSERT
      expect(response.statusCode).toBe(400)
    })
    it('should return 400 statusCode if password length is less that 8', async () => {
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'farazozair5@gmail.com',
        password: 'asdfadsffadsfadsf',
        role: Roles.CUSTOMER,
      }
      // ACT
      const response = await request(app).post('/auth/register').send(userData)
      // ASSERT
      expect(response.statusCode).toBe(400)
    })
    it('should return an array of error messages if email is missing', async () => {
      // ARRANGE
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: '',
        password: 'jelly',
        role: Roles.CUSTOMER,
      }
      // ACT
      const response = await request(app).post('/auth/register').send(userData)
      // ASSERT
      expect(response.body).toHaveProperty('errors')
      expect(
        (response.body as Record<string, string>)?.errors?.length,
      ).toBeGreaterThan(0)
    })
  })
})
