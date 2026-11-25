import { expressjwt, GetVerificationKey } from 'express-jwt'
import JwksClient from 'jwks-rsa'
import { Config } from '../config'
import { type Request } from 'express'

export default expressjwt({
  secret: JwksClient.expressJwtSecret({
    jwksUri: Config.JWKS_URI!,
    cache: true,
    rateLimit: true,
  }) as GetVerificationKey,
  algorithms: ['RS256'],
  getToken(req: Request) {
    const authHeader = req.headers.authorization
    // example of req.headers.authorization => Bearer adsgadsgfadgadf
    // getting the token from header if present
    if (authHeader && authHeader.split(' ')[1] !== undefined) {
      const token = authHeader.split(' ')[1]
      if (token) return token // done to make sure there is no falsy value in token
    }
    // getting the token from cookies if present
    const { accessToken } = req.cookies
    return accessToken
  },
})
