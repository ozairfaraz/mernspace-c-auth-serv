import { checkSchema } from 'express-validator'
import { Roles } from '../constants'

export default checkSchema({
  firstName: {
    notEmpty: { errorMessage: 'firstName is required' },
    trim: true,
  },
  lastName: { notEmpty: { errorMessage: 'lastName is required' }, trim: true },
  email: {
    notEmpty: { errorMessage: 'email is required' },
    trim: true,
    isEmail: { errorMessage: 'Email should be a valid email' },
  },
  password: {
    notEmpty: { errorMessage: 'password is required' },
    isLength: {
      options: { min: 8 },
      errorMessage: 'password must be at least 8 characters',
    },
  },
  role: {
    optional: true, // absent is fine because service defaults it to MANAGER
    trim: true,
    equals: {
      options: Roles.MANAGER,
      errorMessage: `role must be '${Roles.MANAGER}'`,
    },
  },
  tenantId: {
    notEmpty: { errorMessage: 'tenantId is required' },
    isInt: {
      options: { min: 1 },
      errorMessage: 'tenantId must be a positive integer',
    },
    toInt: true,
  },
})
