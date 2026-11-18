import { defineConfig } from 'eslint/config'
import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import globals from 'globals'

export default defineConfig([
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'eslint.config.mjs',
      'jest.config.js',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.ts'],
    languageOptions: {
      globals: { ...globals.node },
    },
    rules: {
      // '@typescript-eslint/no-unused-vars': 'warn',
      'dot-notation': 'error',
      // 'no-console': 'error',
      '@typescript-eslint/no-misused-promises': 'off',
    },
  },
])
