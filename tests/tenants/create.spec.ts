import { DataSource } from 'typeorm'
import { AppDataSource } from '../../src/config/data-source'
import request from 'supertest'
import app from '../../src/app'
import { Tenant } from '../../src/entity/Tenant'
import createJWKSMock from 'mock-jwks'
import { Roles } from '../../src/constants'

describe('POST /tenants', () => {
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
    it('should give 201 status code', async () => {
      const tenantData = {
        name: 'tenant name',
        address: 'tenant address',
      }
      const accessToken = jwks.token({ sub: '1', role: Roles.ADMIN })

      const response = await request(app)
        .post('/tenants')
        .set('Cookie', [`accessToken=${accessToken}`])
        .send(tenantData)

      expect(response.statusCode).toBe(201)
    })
    it('should save the data in the db', async () => {
      const tenantData = {
        name: 'tenant name',
        address: 'tenant address',
      }
      const accessToken = jwks.token({ sub: '1', role: Roles.ADMIN })

      await request(app)
        .post('/tenants')
        .set('Cookie', [`accessToken=${accessToken}`])
        .send(tenantData)

      const tenantRepo = connection.getRepository(Tenant)
      const tenants = await tenantRepo.find()
      expect(tenants).toHaveLength(1)
      expect(tenants[0]?.name).toBe(tenantData.name)
      expect(tenants[0]?.address).toBe(tenantData.address)
    })
    it('should give 401 status code if user is not authenticated', async () => {
      const tenantData = {
        name: 'tenant name',
        address: 'tenant address',
      }

      const response = await request(app).post('/tenants').send(tenantData)

      expect(response.statusCode).toBe(401)

      const tenantRepo = connection.getRepository(Tenant)
      const tenants = await tenantRepo.find()
      expect(tenants).toHaveLength(0)
    })
    it('should give 403 status code if user is not admin', async () => {
      const tenantData = {
        name: 'tenant name',
        address: 'tenant address',
      }
      const managerToken = jwks.token({ sub: '1', role: Roles.MANAGER })
      const response = await request(app)
        .post('/tenants')
        .set('Cookie', [`accessToken=${managerToken}`])
        .send(tenantData)

      expect(response.statusCode).toBe(403)

      const tenantRepo = connection.getRepository(Tenant)
      const tenants = await tenantRepo.find()
      expect(tenants).toHaveLength(0)
    })
    it('should give 400 status code if name and address fields are invalid', async () => {
      const tenantData = {
        name: '',
        address: '',
      }
      const adminToken = jwks.token({ sub: '1', role: Roles.ADMIN })
      const response = await request(app)
        .post('/tenants')
        .set('Cookie', [`accessToken=${adminToken}`])
        .send(tenantData)

      expect(response.statusCode).toBe(400)

      const tenantRepo = connection.getRepository(Tenant)
      const tenants = await tenantRepo.find()
      expect(tenants).toHaveLength(0)
    })
  })

  // describe.skip('Missing fields', () => {})
})
