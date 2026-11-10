
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

const layerRules = {
  paths: [
    { name: 'bcryptjs', message: 'Use IPasswordHasher.' },
    { name: 'jsonwebtoken', message: 'Use ITokenService.' },
    { name: 'redis', message: 'Use IKeyValueStore.' },
    { name: 'nodemailer', message: 'Use IEmailService.' },
    {
      name: 'mongoose',
      message: 'No database code in services or controllers. Use a repository.',
    },
  ],
  patterns: [
    {
      group: ['**/models/*', '!**/interfaces/models/*'],
      message: 'Do not import database models here.',
    },
    {
      group: ['**/repositories/*', '!**/interfaces/repositories/*'],
      message: 'Depend on the repository interface.',
    },
    {
      group: ['**/infrastructure/*', '**/config/redis'],
      message: 'Depend on an interface from interfaces/ports.',
    },
  ],
};

export default tseslint.config(
  {
    ignores: ['dist/**', 'node_modules/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',

      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
        },
      ],

      'no-console': 'warn',
    },
  },
{
  files: ['src/services/**/*.ts', 'src/controllers/**/*.ts'],
  rules: {
    'no-restricted-imports': ['error', layerRules],
  },
},
{
  files: ['src/services/email.service.ts'],
  rules: {
    'no-restricted-imports': 'off',
  },
},
);
