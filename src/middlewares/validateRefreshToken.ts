import { expressjwt } from 'express-jwt'
import { Config } from '../config'
import { type Request } from 'express'
import logger from '../config/logger'
import { AppDataSource } from '../config/data-source'
import { RefreshToken } from '../entity/RefreshToken'
import { IRefreshTokenPayload } from '../types'

export default expressjwt({
  secret: Config.REFRESH_TOKEN_SECRET!,
  algorithms: ['HS256'],
  getToken(req: Request) {
    const { refreshToken } = req.cookies
    return refreshToken
  },
  async isRevoked(_req: Request, token) {
    // console.log(token)
    try {
      const refreshTokenRepo = AppDataSource.getRepository(RefreshToken)
      const refreshToken = await refreshTokenRepo.findOne({
        where: {
          id: Number((token?.payload as IRefreshTokenPayload).id),
          user: { id: Number(token?.payload.sub) },
        },
      })
      return refreshToken === null
    } catch {
      logger.error('error while getting the refresh token', {
        id: (token?.payload as IRefreshTokenPayload).id,
      })
    }
    return true
  },
})
