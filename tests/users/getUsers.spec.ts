import { DataSource } from 'typeorm'
import { AppDataSource } from '../../src/config/data-source'
import app from '../../src/app'
import request from 'supertest'
import createJWKSMock from 'mock-jwks'
// import { User } from '../../src/entity/User'
import { Roles } from '../../src/constants'
// import { User } from '../../src/entity/User'
import bcrypt from 'bcrypt'
import { User } from '../../src/entity/User'

describe('GET /users', () => {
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
    await connection.destroy()
  })

  describe('Given all fields', () => {
    it('should give 200 status code', async () => {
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

      const managerToken = jwks.token({ sub: '1', role: Roles.MANAGER })
      await request(app)
        .post('/users')
        .set('Cookie', [`accessToken=${managerToken}`])
        .send(userData)

      const response = await request(app)
        .get('/users')
        .set('Cookie', [`accessToken=${managerToken}`])
        .send()

      // ASSERT
      expect(response.statusCode).toBe(200)
    })
    it('should return all the users', async () => {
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

      const managerToken = jwks.token({ sub: '1', role: Roles.MANAGER })
      await request(app)
        .post('/users')
        .set('Cookie', [`accessToken=${adminToken}`])
        .send(userData)

      const response = await request(app)
        .get('/users')
        .set('Cookie', [`accessToken=${managerToken}`])
        .send()

      // ASSERT
      expect(response.body).toHaveLength(1)
    })
    it('should return user by id', async () => {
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

      const managerToken = jwks.token({ sub: '1', role: Roles.MANAGER })
      await request(app)
        .post('/users')
        .set('Cookie', [`accessToken=${adminToken}`])
        .send(userData)

      const response = await request(app)
        .get('/users/1')
        .set('Cookie', [`accessToken=${managerToken}`])
        .send()

      // ASSERT
      expect(response.body.email).toBe(userData.email)
    })
    it('should update user by id', async () => {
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

      const managerToken = jwks.token({ sub: '1', role: Roles.MANAGER })
      await request(app)
        .post('/users')
        .set('Cookie', [`accessToken=${adminToken}`])
        .send(userData)

      const response = await request(app)
        .patch('/users/1')
        .set('Cookie', [`accessToken=${managerToken}`])
        .send({ password: 'jej5@gmail.com', email: 'jej5@gmail.com' })

      // ASSERT
      const isMatch = await bcrypt.compare(
        'jej5@gmail.com',
        response.body.password,
      )
      expect(isMatch).toBe(true)
      expect(response.body.email).toBe('jej5@gmail.com')
    })
    it('should delete the user by id', async () => {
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

      const managerToken = jwks.token({ sub: '1', role: Roles.MANAGER })
      await request(app)
        .post('/users')
        .set('Cookie', [`accessToken=${adminToken}`])
        .send(userData)

      await request(app)
        .delete('/users/1')
        .set('Cookie', [`accessToken=${managerToken}`])
        .send()

      // ASSERT
      const userRepository = connection.getRepository(User)
      const users = await userRepository.find()
      expect(users).toHaveLength(0)
    })
  })

  // describe.skip('Missing fields', () => {})
})
