import { checkSchema } from 'express-validator'

// export default [body('email').notEmpty()]

export default checkSchema({
  email: {
    errorMessage: 'email is required',
    notEmpty: true,
    trim: true,
    isEmail: true,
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
