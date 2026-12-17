import fs from 'node:fs'
import { generateKeyPairSync } from 'node:crypto'
import { verify } from 'jsonwebtoken'
import { type Repository } from 'typeorm'
import { Config } from '../../src/config'
import { TokenService } from '../../src/services/TokenService'
import { type RefreshToken } from '../../src/entity/RefreshToken'

describe('TokenService', () => {
  const originalPrivateKey = Config.PRIVATE_KEY

  afterEach(() => {
    Config.PRIVATE_KEY = originalPrivateKey
    jest.restoreAllMocks()
  })

  describe('generateAccessToken', () => {
    it('should sign with the private key from config when it is set', () => {
      // AAA concept
      // ARRANGE
      const { privateKey, publicKey } = generateKeyPairSync('rsa', {
        modulusLength: 2048,
      })
      Config.PRIVATE_KEY = privateKey
        .export({ type: 'pkcs8', format: 'pem' })
        .toString()
        .replace(/\n/g, '\\n')
      const tokenService = new TokenService(
        {} as unknown as Repository<RefreshToken>,
      )

      // ACT
      const accessToken = tokenService.generateAccessToken({
        sub: '1',
        role: 'customer',
      })

      // ASSERT
      const decoded = verify(
        accessToken,
        publicKey.export({ type: 'spki', format: 'pem' }).toString(),
        { algorithms: ['RS256'], issuer: 'auth-service' },
      )
      expect(decoded).toMatchObject({ sub: '1', role: 'customer' })
    })

    it('should throw a 500 error when no key is set and the key file is missing', () => {
      // AAA concept
      // ARRANGE
      Config.PRIVATE_KEY = ''
      const actualReadFileSync = fs.readFileSync
      jest.spyOn(fs, 'readFileSync').mockImplementation(((path, options) => {
        if (String(path).endsWith('certs/privateKey.pem')) {
          throw new Error('ENOENT: no such file or directory')
        }
        return actualReadFileSync(path, options)
      }) as typeof fs.readFileSync)
      const tokenService = new TokenService(
        {} as unknown as Repository<RefreshToken>,
      )

      // ACT & ASSERT
      expect(() =>
        tokenService.generateAccessToken({ sub: '1', role: 'customer' }),
      ).toThrow('Secret Key is not set')

      try {
        tokenService.generateAccessToken({ sub: '1', role: 'customer' })
      } catch (err) {
        expect(err).toHaveProperty('status', 500)
      }
    })
  })

  describe('deleteRefreshToken', () => {
    it('should delete the refresh token by its id', async () => {
      // AAA concept
      // ARRANGE
      const deleteMock = jest.fn().mockResolvedValue({ affected: 1 })
      const tokenService = new TokenService({
        delete: deleteMock,
      } as unknown as Repository<RefreshToken>)

      // ACT
      const result = await tokenService.deleteRefreshToken(42)

      // ASSERT
      expect(deleteMock).toHaveBeenCalledWith({ id: 42 })
      expect(result).toEqual({ affected: 1 })
    })
  })
})
