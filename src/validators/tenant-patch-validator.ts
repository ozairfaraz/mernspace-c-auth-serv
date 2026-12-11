import { checkSchema } from 'express-validator'

export default checkSchema({
  name: {
    optional: true,
    trim: true,
    notEmpty: { errorMessage: 'name cannot be empty' },
    isLength: { options: { max: 100 }, errorMessage: 'name is too long' },
  },
  address: {
    optional: true,
    trim: true,
    notEmpty: { errorMessage: 'address cannot be empty' },
    isLength: { options: { max: 255 }, errorMessage: 'address is too long' },
  },
})
