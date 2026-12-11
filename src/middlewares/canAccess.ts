import { Request, Response, NextFunction } from 'express'
import { authRequest } from '../types'
import createHttpError from 'http-errors'

export const canAccess = (roles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const _req = req as authRequest
    const roleInRequest = _req.auth.role

    if (!roles.includes(roleInRequest)) {
      const err = createHttpError(403, 'You dont have enough permission')
      next(err)
      return
    }
    next()
  }
}
