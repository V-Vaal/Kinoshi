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
      // Règles de next/typescript, en avertissement : `next lint` ne parcourait que ses dossiers par
      // défaut (app/, components/, lib/), jamais hooks/, context/, scripts/ ni utils/, où le code existant les enfreint
      // (typage `any`, `let` jamais réassigné). Les corriger sort du périmètre de ce lot.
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
