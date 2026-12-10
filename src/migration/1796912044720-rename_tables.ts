import { MigrationInterface, QueryRunner } from 'typeorm'

export class RenameTables1796912044720 implements MigrationInterface {
  name = 'RenameTables1796912044720'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "refresh_token" DROP CONSTRAINT "FK_8e913e288156c133999341156ad"`,
    )
    await queryRunner.renameTable('user', 'users')
    await queryRunner.renameTable('refresh_token', 'refreshTokens')
    await queryRunner.query(
      `ALTER TABLE "refreshTokens" ADD CONSTRAINT "FK_265bec4e500714d5269580a0219" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "RefreshTokens" DROP CONSTRAINT "FK_6dfd786f75cfe054e9ae3a45f5e"`,
    )
    await queryRunner.renameTable('users', 'user')
    await queryRunner.renameTable('refreshTokens', 'refresh_token')
  }
}
