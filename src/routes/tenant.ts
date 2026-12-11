import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express'
import { TenantController } from '../controllers/TenantController'
import { TenantService } from '../services/TenantService'
import { AppDataSource } from '../config/data-source'
import { Tenant } from '../entity/Tenant'
import logger from '../config/logger'
import authenticate from '../middlewares/authenticate'
import { canAccess } from '../middlewares/canAccess'
import { Roles } from '../constants'
import tenantCreateValidator from '../validators/tenant-create-validator'
import tenantPatchValidator from '../validators/tenant-patch-validator'

const router = express.Router()

const tenantRepository = AppDataSource.getRepository(Tenant)
const tenantService = new TenantService(tenantRepository)
const tenantController = new TenantController(tenantService, logger)

router.post(
  '/',
  authenticate,
  canAccess([Roles.ADMIN]),
  tenantCreateValidator,
  (req: Request, res: Response, next: NextFunction) => {
    tenantController.create(req, res, next)
  },
)

router.get(
  '/',
  authenticate,
  canAccess([Roles.ADMIN, Roles.MANAGER, Roles.CUSTOMER]),
  (req: Request, res: Response, next: NextFunction) => {
    tenantController.getAll(req, res, next)
  },
)

router.get(
  '/:tenantId',
  authenticate,
  canAccess([Roles.ADMIN, Roles.MANAGER, Roles.CUSTOMER]),
  (req: Request, res: Response, next: NextFunction) => {
    tenantController.getOne(req, res, next)
  },
)

router.patch(
  '/:tenantId',
  authenticate,
  canAccess([Roles.ADMIN, Roles.MANAGER, Roles.CUSTOMER]),
  tenantPatchValidator,
  (req: Request, res: Response, next: NextFunction) => {
    tenantController.updateOne(req, res, next)
  },
)

router.delete(
  '/:tenantId',
  authenticate,
  canAccess([Roles.ADMIN, Roles.MANAGER, Roles.CUSTOMER]),
  (req: Request, res: Response, next: NextFunction) => {
    tenantController.deleteOne(req, res, next)
  },
)

export default router
