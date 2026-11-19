import { checkSchema } from 'express-validator'

export default checkSchema({
  email: {
    errorMessage: 'email is required',
    notEmpty: true,
    trim: true,
    isEmail: {
      errorMessage: 'Email should be a valid email',
    },
  },
  password: {
    errorMessage: 'password is required',
    notEmpty: true,
    trim: true,
  },
})
