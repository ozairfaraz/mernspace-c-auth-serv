import { checkSchema } from 'express-validator'

export default checkSchema({
  name: {
    errorMessage: 'name is invalid',
    trim: true,
    notEmpty: {
      errorMessage: 'name is required',
    },
  },
  address: {
    errorMessage: 'address is invalid',
    trim: true,
    notEmpty: {
      errorMessage: 'address is required',
    },
  },
})
