import fs from 'fs'
import path from 'path'
import createHttpError from 'http-errors'
import { sign } from 'jsonwebtoken'
import { type JwtPayload } from 'jsonwebtoken'
import { Config } from '../config'

export class TokenService {
  generateAccessToken(payload: JwtPayload) {
    let privateKey: Buffer
    try {
      privateKey = fs.readFileSync(
        path.join(__dirname, '../../certs/privateKey.pem'),
      )
    } catch {
      const err = createHttpError(500, 'Error in reading the private key')
      throw err
    }
    const accessToken = sign(payload, privateKey, {
      algorithm: 'RS256',
      expiresIn: '1h',
      issuer: 'auth-service',
    })
    return accessToken
  }

  generateRefreshToken(payload: JwtPayload) {
    const refreshToken = sign(payload, Config.REFRESH_TOKEN_SECRET!, {
      algorithm: 'HS256',
      expiresIn: '1y',
      issuer: 'auth-service',
      jwtid: String(payload.id),
    })
    return refreshToken
  }
}
