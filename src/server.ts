import app from './app'
import { Config } from './config'
import logger from './config/logger'

function startServer(): void {
  const PORT: number = Number(Config.PORT)
  // console.log(PORT)
  try {
    app.listen(PORT, () => {
      logger.info('Server is running on port', { PORT: PORT })
      logger.error('galti ho gyi maaf karna')
    })
  } catch (err) {
    console.log(err)
    process.exit(1)
  }
}

startServer()
