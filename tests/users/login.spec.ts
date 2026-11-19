import { DataSource } from 'typeorm'
import { AppDataSource } from '../../src/config/data-source'
import app from '../../src/app'
import request from 'supertest'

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
    await connection.destroy()
  })

  describe('Given all fields', () => {
    it.todo(
      'should login the user',
      // async ()=>{}
    )
    it('should give 200 statusCode on the login endpoint', async () => {
      // ARRANGE
      // ACT
      const response = await request(app).post('/auth/login')
      // ASSERT
      expect(response.statusCode).toBe(200)
    })
  })
})
