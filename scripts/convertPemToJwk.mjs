import fs from 'node:fs'
import rsaPemToJwk from 'rsa-pem-to-jwk'
import path from 'node:path'
import console from 'node:console'

const privateKey = fs.readFileSync(
  path.join(import.meta.dirname, '../certs/privateKey.pem'),
)

const jwk = rsaPemToJwk(privateKey, { use: 'sig' }, 'public')

console.log(JSON.stringify({ keys: [jwk] }, null, 2))
