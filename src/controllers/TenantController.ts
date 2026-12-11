import { type Request, type Response, type NextFunction } from 'express'
import { TenantService } from '../services/TenantService'
import { type Logger } from 'winston'
import { validationResult } from 'express-validator'
import createHttpError from 'http-errors'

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

  async getOne(req: Request, res: Response, next: NextFunction) {
    try {
      const { tenantId } = req.params
      const tenant = await this.tenantService.getOne(Number(tenantId))
      if (!tenant) {
        next(createHttpError(404, 'Tenant not found'))
        return
      }
      res.status(200).json(tenant)
    } catch (err) {
      next(err)
      return
    }
  }

  async updateOne(req: Request, res: Response, next: NextFunction) {
    // Validating fields
    const result = validationResult(req)
    if (!result.isEmpty()) {
      return res.status(400).json({ errors: result.array() })
    }

    const tenantId = Number(req.params.tenantId)
    if (!tenantId || tenantId <= 0) {
      next(createHttpError(400, 'Invalid tenant id'))
      return
    }

    try {
      const tenant = await this.tenantService.updateOne(tenantId, req.body)
      if (!tenant) {
        next(createHttpError(404, 'Tenant not found'))
        return
      }
      this.logger.info('tenant has been updated', { id: tenantId })
      res
        .status(200)
        .json({ id: tenantId, message: 'tenant updated successfully' })
    } catch (err) {
      next(err)
      return
    }
  }

  async deleteOne(req: Request, res: Response, next: NextFunction) {
    const tenantId = Number(req.params.tenantId)
    if (!tenantId || tenantId <= 0) {
      next(createHttpError(400, 'Invalid tenant id'))
      return
    }

    try {
      const tenant = await this.tenantService.deleteOne(tenantId)
      if (!tenant.affected) {
        next(createHttpError(404, 'Tenant not found'))
        return
      }
      this.logger.info('tenant has been deleted', { id: tenantId })
      res
        .status(200)
        .json({ id: tenantId, message: 'tenant deleted successfully' })
    } catch (err) {
      next(err)
      return
    }
  }
}
