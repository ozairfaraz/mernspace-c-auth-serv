import { checkSchema } from 'express-validator'

// export default [body('email').notEmpty()]

export default checkSchema({
  email: {
    errorMessage: 'email is required',
    notEmpty: true,
    trim: true,
  },
})
