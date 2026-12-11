import { type Request, type Response, type NextFunction } from 'express'
import { TenantService } from '../services/TenantService'
import { type Logger } from 'winston'
import { validationResult } from 'express-validator'

export class TenantController {
  constructor(
    private tenantService: TenantService,
    private logger: Logger,
  ) {}

  async create(req: Request, res: Response, next: NextFunction) {
    // Validating fields
    const result = validationResult(req)
    if (!result.isEmpty()) {
      return res.status(400).json({ errors: result.array() })
    }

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

  async getAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const tenants = await this.tenantService.getAll()
      this.logger.debug('tenant fetched', { count: tenants.length })
      res.status(200).json(tenants)
    } catch (err) {
      next(err)
      return
    }
  }
}
