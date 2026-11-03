import request from 'supertest'
import app from '../../src/app'

describe('POST /auth/register', () => {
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
  })
  describe.skip('missing fields', () => {})
})
