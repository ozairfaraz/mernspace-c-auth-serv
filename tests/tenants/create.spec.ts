import { DataSource } from 'typeorm'
import { AppDataSource } from '../../src/config/data-source'
import request from 'supertest'
import app from '../../src/app'
import { Tenant } from '../../src/entity/Tenant'

describe('POST /tenants', () => {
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
    it('should give 201 status code', async () => {
      const tenantData = {
        name: 'tenant name',
        address: 'tenant address',
      }

      const response = await request(app).post('/tenants').send(tenantData)

      expect(response.statusCode).toBe(201)
    })
    it('should save the data in the db', async () => {
      const tenantData = {
        name: 'tenant name',
        address: 'tenant address',
      }

      await request(app).post('/tenants').send(tenantData)

      const tenantRepo = connection.getRepository(Tenant)
      const tenants = await tenantRepo.find()
      expect(tenants).toHaveLength(1)
      expect(tenants[0]?.name).toBe(tenantData.name)
      expect(tenants[0]?.address).toBe(tenantData.address)
    })
  })

  // describe.skip('Missing fields', () => {})
})
