import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-console': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }], // x == null is allowed (null or undefined)
      'prefer-const': 'error',
      'no-var': 'error',

      // API calls go through src/services only (one clear place for every call)
      'no-restricted-imports': [
        'error',
        {
          paths: [{ name: 'axios', message: 'Call a function from src/services instead.' }],
          patterns: [
            {
              group: ['**/services/api'],
              message: 'Call a function from src/services instead (services/api.ts is used only by services).',
            },
          ],
        },
      ],
    },
  },
  {
    // the only files that may use axios directly
    files: ['src/services/**/*.ts', 'src/utils/getErrorMessage.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },
])