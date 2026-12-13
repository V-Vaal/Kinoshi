import { dirname } from 'path'
import { fileURLToPath } from 'url'
import { FlatCompat } from '@eslint/eslintrc'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const compat = new FlatCompat({
  baseDirectory: __dirname,
})

const eslintConfig = [
  {
    // `eslint .` parcourt tout le dossier : exclure les sorties de build et de test
    ignores: [
      '.next/**',
      'node_modules/**',
      'next-env.d.ts',
      'playwright-report/**',
      'e2e/test-results/**',
      'e2e/screenshots/**',
    ],
  },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    rules: {
      '@typescript-eslint/no-unused-vars': 'warn',
      // Règles de next/typescript que `next lint` n'appliquait pas : en avertissement,
      // pour ne pas bloquer sur du code existant (typage `any`, `let` jamais réassigné)
      '@typescript-eslint/no-explicit-any': 'warn',
      'prefer-const': 'warn',
      'react/no-unescaped-entities': 'off',
    },
  },
  {
    // Playwright nomme `use` la fonction de ses fixtures : ce n'est pas un hook React
    files: ['e2e/**/*.ts'],
    rules: { 'react-hooks/rules-of-hooks': 'off' },
  },
]

export default eslintConfig
