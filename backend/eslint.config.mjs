import js from '@eslint/js';
import tseslint from 'typescript-eslint';

// Layer rules: services and controllers may only depend on interfaces (DIP).
const layerRules = {
  paths: [
    { name: 'bcryptjs', message: 'Use IPasswordHasher.' },
    { name: 'jsonwebtoken', message: 'Use ITokenService.' },
    { name: 'redis', message: 'Use IKeyValueStore.' },
    { name: 'nodemailer', message: 'Use IEmailService.' },
    { name: 'winston', message: 'Use ILogger (inject TOKENS.Logger).' },
    {
      name: 'mongoose',
      message: 'No database code in services or controllers. Use a repository.',
    },
    {
      name: 'tsyringe',
      importNames: ['container'],
      message: 'Do not pull objects out of the container here. Ask for them in the constructor with @inject.',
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
    {
      group: ['**/utils/logger'],
      message: 'Use ILogger (inject TOKENS.Logger).',
    },
  ],
};

export default tseslint.config(
  {
    ignores: ['dist/**', 'node_modules/**', 'logs/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],

      // private and protected class members start with "_" (e.g. this._userRepository)
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: ['classProperty', 'parameterProperty'],
          modifiers: ['private'],
          format: ['camelCase'],
          leadingUnderscore: 'require',
        },
        {
          selector: ['classProperty', 'parameterProperty'],
          modifiers: ['protected'],
          format: ['camelCase'],
          leadingUnderscore: 'require',
        },
        { selector: 'class', format: ['PascalCase'] },
        { selector: 'interface', format: ['PascalCase'] },
      ],

      'no-console': 'error', // use the logger
      // .env values are read in ONE place: src/config/env.ts
      'no-restricted-properties': [
        'error',
        { object: 'process', property: 'env', message: 'Use config from src/config/env.ts (values come from .env).' },
      ],
      eqeqeq: ['error', 'always', { null: 'ignore' }], // x == null is allowed (null or undefined)
      'prefer-const': 'error',
      'no-var': 'error',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
    },
  },
  {
    // EXCEPTION: env.ts is the only file allowed to read process.env.
    // MUST stay below the rules block above: later blocks win.
    files: ['**/config/env.ts'],
    rules: { 'no-restricted-properties': 'off' },
  },
  {
    files: ['src/services/**/*.ts', 'src/controllers/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', layerRules],
    },
  },
);