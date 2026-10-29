import app from './app'
import { Config } from './config'

function startServer(): void {
  const PORT: number = Number(Config.PORT)
  // console.log(PORT)
  try {
    app.listen(PORT, () => {
      console.log(`app is running on port ${PORT}`)
    })
  } catch (err) {
    console.log(err)
    process.exit(1)
  }
}

startServer()
