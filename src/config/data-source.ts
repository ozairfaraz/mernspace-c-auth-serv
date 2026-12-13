import 'reflect-metadata'
import { DataSource } from 'typeorm'
import { Config } from './index'
import path from 'path'

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: Config.DB_HOST,
  port: Number(Config.DB_PORT),
  username: Config.DB_USERNAME,
  password: Config.DB_PASSWORD,
  database: Config.DB_NAME,
  // WARN: turn sysnhronize to false when on production
  synchronize: false,
  logging: false,
  entities: [path.join(__dirname, '../entity/*.{js,ts}')],
  migrations: [path.join(__dirname, '../migration/*.{js,ts}')],
  subscribers: [],
})
