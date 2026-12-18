import app from './app'
import { Config } from './config'
import { AppDataSource } from './config/data-source'
import logger from './config/logger'
import { ensureDefaultAdmin } from './services/seedAdmin'

async function startServer() {
  const PORT: number = Number(Config.PORT)
  try {
    await AppDataSource.initialize()
    await ensureDefaultAdmin(AppDataSource)
    logger.info(
      `Database successfully connected and env set to ${Config.NODE_ENV}`,
    )
    app.listen(PORT, () => {
      logger.info('Server is running on port', { PORT: PORT })
    })
  } catch (err) {
    console.log(err)
    process.exit(1)
  }
}

startServer()
