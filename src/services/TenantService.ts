import { type Repository } from 'typeorm'
import { Tenant } from '../entity/Tenant'
import { ITenant } from '../types'

export class TenantService {
  constructor(private tenantRepository: Repository<Tenant>) {}

  async create(tenantData: ITenant) {
    return await this.tenantRepository.save(tenantData)
  }

  async getAll() {
    return await this.tenantRepository.find()
  }

  async getOne(tenantId: number) {
    return await this.tenantRepository.findOneBy({ id: Number(tenantId) })
  }

  async updateOne(tenantId: number, tenantData: Partial<ITenant>) {
    const result = await this.tenantRepository.update(tenantId, tenantData)
    //  UpdateResult { raw: [], affected: 1, generatedMaps: [] }
    // So to answer directly: no, it does not return the updated value. It returns a summary object. affected is your success signal:
    // - affected === 1 → row found and updated
    // - affected === 0 → no row with that id (not found)
    // - affected === undefined → driver didn't report a count (not an issue with pg)
    if (!result.affected) return null
    return await this.tenantRepository.findOneBy({ id: tenantId })
  }

  async deleteOne(tenantId: number) {
    return await this.tenantRepository.delete({ id: tenantId })
  }
}
