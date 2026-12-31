import nx from '@nx/eslint-plugin';
import angular from 'angular-eslint';

export default [
  { ignores: ['**/dist', '**/generated', '**/.angular', '**/.wrangler', '**/node_modules'] },
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  {
    files: ['**/*.ts', '**/*.mts', '**/*.mjs'],
    rules: {
      // Turns the architecture into a rule: an app cannot import another app, and browser code
      // cannot import server code.
      '@nx/enforce-module-boundaries': [
        'error',
        {
          allow: ['^.*/tools/federation/base-config\\.mjs$'],
          depConstraints: [
            {
              sourceTag: 'scope:frontend',
              onlyDependOnLibsWithTags: ['scope:frontend', 'scope:shared'],
            },
            {
              sourceTag: 'scope:backend',
              onlyDependOnLibsWithTags: ['scope:backend', 'scope:shared'],
            },
            { sourceTag: 'scope:shared', onlyDependOnLibsWithTags: ['scope:shared'] },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.ts', '**/*.mts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  ...angular.configs.tsRecommended.map((config) => ({
    ...config,
    files: ['apps/frontend/**/*.ts', 'libs/frontend/**/*.ts'],
  })),
  {
    files: ['apps/frontend/**/*.ts', 'libs/frontend/**/*.ts'],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/component-class-suffix': 'off',
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'pv', style: 'kebab-case' },
      ],
    },
  },
  ...[...angular.configs.templateRecommended, ...angular.configs.templateAccessibility].map(
    (config) => ({ ...config, files: ['**/*.html'] }),
  ),
];
