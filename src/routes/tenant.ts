import express, { type Request, type Response } from 'express'

const router = express.Router()

router.post('/', (_req: Request, res: Response) => {
  res.status(201).json({})
})

export default router
