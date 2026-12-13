import { type Request } from 'express'

export interface UserData {
  firstName: string
  lastName: string
  email: string
  password: string
  role: string
  tenantId?: number
}

export interface RegisterUserRequest extends Request {
  body: UserData
}

export interface authRequest extends Request {
  auth: {
    sub: string
    role: string
    id?: string
  }
}

export interface IRefreshTokenPayload {
  id: string
}

export interface ITenant {
  name: string
  address: string
}
