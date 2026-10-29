import { Config } from './config'

function loggerExample(name: string): void {
  console.log('yo am a function', name)
  const user = {
    name: 'ozin',
  }
  console.log(user.name)
  console.log(Config.PORT)
}

loggerExample('lemons')
