import { DataSource } from 'typeorm'
import { AppDataSource } from '../../src/config/data-source'
import app from '../../src/app'
import request from 'supertest'
import createJWKSMock from 'mock-jwks'
// import { User } from '../../src/entity/User'
// import { Roles } from '../../src/constants'

describe('POST /auth/refresh', () => {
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
    it('refresh endpoint exists', async () => {
      const response = await request(app).post('/auth/refresh').send()
      // ASSERT
      expect(response.statusCode).toBeDefined()
    })
  })
  describe('Missing fields', () => {})
})
