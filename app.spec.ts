import app from './src/app'
import { paramLogger } from './src/utils'
import request from 'supertest'

describe.skip('App', () => {
  it('should be the param given', () => {
    const item = paramLogger('jelly')
    expect(item).toBe('jelly')
  })
  it('should give statusCode 200', async () => {
    const response = await request(app).get('/')
    expect(response.statusCode).toBe(200)
  })
})
