import { generateKeyPairSync } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import console from 'node:console'

const { publicKey, privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: {
    type: 'pkcs1',
    format: 'pem',
  },
  privateKeyEncoding: {
    type: 'pkcs1',
    format: 'pem',
  },
})

console.log('Public Key:\n', publicKey)
console.log('Private Key:\n', privateKey)

writeFileSync('certs/privateKey.pem', privateKey)
writeFileSync('certs/publicKey.pem', publicKey)
