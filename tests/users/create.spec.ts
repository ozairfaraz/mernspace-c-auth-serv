import { DataSource } from 'typeorm'
import { AppDataSource } from '../../src/config/data-source'
import app from '../../src/app'
import request from 'supertest'
import createJWKSMock from 'mock-jwks'
// import { User } from '../../src/entity/User'
import { Roles } from '../../src/constants'
import { User } from '../../src/entity/User'

describe('POST /users', () => {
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
    it('should give 201 statusCode', async () => {
      // Create a tenant

      const adminToken = jwks.token({ sub: '1', role: Roles.ADMIN })

      const tenantData = {
        name: 'tenant name',
        address: 'tenant address',
      }

      const tenantResponse = await request(app)
        .post('/tenants')
        .set('Cookie', [`accessToken=${adminToken}`])
        .send(tenantData)

      // Create a manager user connected to the tenant
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'lel5@gmail.com',
        password: 'jelly1234',
        tenantId: tenantResponse.body.id,
        role: Roles.MANAGER,
      }
      const response = await request(app)
        .post('/users')
        .set('Cookie', [`accessToken=${adminToken}`])
        .send(userData)
      // ASSERT
      expect(response.statusCode).toBe(201)
    })
    it('should persist the manager user in the Database', async () => {
      // Create a tenant

      const adminToken = jwks.token({ sub: '1', role: Roles.ADMIN })

      const tenantData = {
        name: 'tenant name',
        address: 'tenant address',
      }

      const tenantResponse = await request(app)
        .post('/tenants')
        .set('Cookie', [`accessToken=${adminToken}`])
        .send(tenantData)

      // Create a manager user connected to the tenant
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'lel5@gmail.com',
        password: 'jelly1234',
        tenantId: tenantResponse.body.id,
        role: Roles.MANAGER,
      }
      await request(app)
        .post('/users')
        .set('Cookie', [`accessToken=${adminToken}`])
        .send(userData)
      // ASSERT

      const userRepository = connection.getRepository(User)
      const users = await userRepository.find()
      expect(users).toHaveLength(1)
      expect(users[0]?.email).toBe(userData.email)
    })
    it('should create manager user', async () => {
      // Create a tenant

      const adminToken = jwks.token({ sub: '1', role: Roles.ADMIN })

      const tenantData = {
        name: 'tenant name',
        address: 'tenant address',
      }

      const tenantResponse = await request(app)
        .post('/tenants')
        .set('Cookie', [`accessToken=${adminToken}`])
        .send(tenantData)

      // Create a manager user connected to the tenant
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'lel5@gmail.com',
        password: 'jelly1234',
        tenantId: tenantResponse.body.id,
        role: Roles.MANAGER,
      }
      await request(app)
        .post('/users')
        .set('Cookie', [`accessToken=${adminToken}`])
        .send(userData)
      // ASSERT

      const userRepository = connection.getRepository(User)
      const users = await userRepository.find()
      expect(users).toHaveLength(1)
      expect(users[0]?.role).toBe(Roles.MANAGER)
    })
    it('should return 403 statusCode if a non admin user tries to create a manager user', async () => {
      // Create a tenant

      const adminToken = jwks.token({ sub: '1', role: Roles.ADMIN })

      const tenantData = {
        name: 'tenant name',
        address: 'tenant address',
      }

      const tenantResponse = await request(app)
        .post('/tenants')
        .set('Cookie', [`accessToken=${adminToken}`])
        .send(tenantData)

      // Create a manager user connected to the tenant
      const userData = {
        firstName: 'Faraz',
        lastName: 'Ozair',
        email: 'lel5@gmail.com',
        password: 'jelly1234',
        tenantId: tenantResponse.body.id,
        // role: Roles.MANAGER,
      }

      const managerToken = jwks.token({ sub: '1', role: Roles.MANAGER })
      const response = await request(app)
        .post('/users')
        .set('Cookie', [`accessToken=${managerToken}`])
        .send(userData)
      // ASSERT

      expect(response.statusCode).toBe(403)
    })
  })

  // describe.skip('Missing fields', () => {})
})
