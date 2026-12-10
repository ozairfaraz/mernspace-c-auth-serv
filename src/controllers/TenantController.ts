import { type Request, type Response, type NextFunction } from 'express'
import { TenantService } from '../services/TenantService'
import { type Logger } from 'winston'

export class TenantController {
  constructor(
    private tenantService: TenantService,
    private logger: Logger,
  ) {}

  async create(req: Request, res: Response, next: NextFunction) {
    const { name, address } = req.body
    this.logger.debug('Request for creating tenant', req.body)

    try {
      const tenant = await this.tenantService.create({ name, address })
      this.logger.info('tenant has been created', { id: tenant.id })
      res
        .status(201)
        .json({ id: tenant.id, message: 'tenant created successfully' })
    } catch (err) {
      next(err)
      return
    }
  }
}
