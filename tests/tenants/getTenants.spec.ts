import { DataSource } from 'typeorm'
import { AppDataSource } from '../../src/config/data-source'
import request from 'supertest'
import app from '../../src/app'
// import { Tenant } from '../../src/entity/Tenant'
import createJWKSMock from 'mock-jwks'
import { Roles } from '../../src/constants'
import { Tenant } from '../../src/entity/Tenant'

describe('GET /tenants', () => {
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
    it('should give 200 status code on hit', async () => {
      const adminToken = jwks.token({ sub: '1', role: Roles.ADMIN })
      const response = await request(app)
        .get('/tenants')
        .set('Cookie', [`accessToken=${adminToken}`])
        .send()

      expect(response.statusCode).toBe(200)
    })
    it('should give all the tenants info', async () => {
      const tenantData = {
        name: 'tenant name',
        address: 'tenant address',
      }
      const accessToken = jwks.token({ sub: '1', role: Roles.ADMIN })

      await request(app)
        .post('/tenants')
        .set('Cookie', [`accessToken=${accessToken}`])
        .send(tenantData)

      const response = await request(app)
        .get('/tenants')
        .set('Cookie', [`accessToken=${accessToken}`])
        .send()

      expect(response.body).toHaveLength(1)
      expect(response.body[0].name).toBe(tenantData.name)
      expect(response.body[0].address).toBe(tenantData.address)
    })
    it('should give tenant by Id on param tenantId', async () => {
      const tenantData = {
        name: 'tenant name',
        address: 'tenant address',
      }
      const accessToken = jwks.token({ sub: '1', role: Roles.ADMIN })

      const registerResponse = await request(app)
        .post('/tenants')
        .set('Cookie', [`accessToken=${accessToken}`])
        .send(tenantData)

      const tenantId = registerResponse.body.id
      const response = await request(app)
        .get(`/tenants/${tenantId}`)
        .set('Cookie', [`accessToken=${accessToken}`])
        .send()

      expect(response.body).toMatchObject({
        id: tenantId,
        name: tenantData.name,
        address: tenantData.address,
      })
    })
    it('should update the tenant', async () => {
      const tenantData = {
        name: 'tenant name',
        address: 'tenant address',
      }
      const accessToken = jwks.token({ sub: '1', role: Roles.ADMIN })

      const registerResponse = await request(app)
        .post('/tenants')
        .set('Cookie', [`accessToken=${accessToken}`])
        .send(tenantData)

      const tenantId = registerResponse.body.id

      const newTenantData = {
        name: 'new tenant name',
        address: 'new tenant address',
      }

      await request(app)
        .patch(`/tenants/${tenantId}`)
        .set('Cookie', [`accessToken=${accessToken}`])
        .send(newTenantData)

      const tenantRepository = connection.getRepository(Tenant)
      const tenant = await tenantRepository.findOneBy({ id: tenantId })
      expect(tenant?.name).toBe(newTenantData.name)
      expect(tenant?.address).toBe(newTenantData.address)
    })
    it('should delete the tenant', async () => {
      const tenantData = {
        name: 'tenant name',
        address: 'tenant address',
      }
      const accessToken = jwks.token({ sub: '1', role: Roles.ADMIN })

      const registerResponse = await request(app)
        .post('/tenants')
        .set('Cookie', [`accessToken=${accessToken}`])
        .send(tenantData)

      const tenantId = registerResponse.body.id

      const response = await request(app)
        .delete(`/tenants/${tenantId}`)
        .set('Cookie', [`accessToken=${accessToken}`])
        .send()

      expect(response.statusCode).toBe(200)
      const tenantRepository = connection.getRepository(Tenant)
      const tenants = await tenantRepository.find()
      expect(tenants).toHaveLength(0)
    })
  })

  // describe.skip('Missing fields', () => {})
})
