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
  firstName: {
    errorMessage: 'firstName is required',
    notEmpty: true,
    trim: true,
  },
  lastName: {
    errorMessage: 'lastName is required',
    notEmpty: true,
    trim: true,
  },
  password: {
    errorMessage: 'password is required',
    notEmpty: true,
    trim: true,
    isLength: {
      options: { max: 7 },
      errorMessage: 'Must be fewer than 8 characters',
    },
  },
})
