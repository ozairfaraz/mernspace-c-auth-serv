import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm'
import { Tenant } from './Tenant'

@Entity({ name: 'users' })
export class User {
  @PrimaryGeneratedColumn()
  id: number

  @Column()
  firstName: string

  @Column()
  lastName: string

  @Column({ unique: true })
  email: string

  @Column({ select: false })
  password: string

  @Column()
  role: string

  // this is nullable but still
  // TODO: write migration file and make the type nullable too so its honest
  // @ManyToOne(() => Tenant, { nullable: true, onDelete: 'SET NULL' })
  // somethings like this
  @ManyToOne(() => Tenant)
  tenant: Tenant
}
