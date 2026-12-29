import eslint from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import angular from 'angular-eslint';
import prettier from 'eslint-config-prettier';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

const effectRules = [
  'error',
  {
    selector: "ClassBody CallExpression[callee.name='effect']:not(MethodDefinition[kind='constructor'] *)",
    message: 'Create effect() in the constructor.',
  },
  {
    selector: "CallExpression[callee.name='effect'] > ArrowFunctionExpression > BlockStatement",
    message: 'An effect calls one private method: effect(() => this.handleChange()).',
  },
];

function selectors(prefix) {
  return {
    '@angular-eslint/component-selector': [
      'error',
      [
        { type: 'element', prefix, style: 'kebab-case' },
        { type: 'attribute', prefix, style: 'camelCase' },
      ],
    ],
    '@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix, style: 'camelCase' }],
  };
}

/** Core serves every feature, and shared sits below them both: neither imports a feature, nor shared core. */
function boundaries(files, features) {
  return {
    files: [files],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { regex: `^\\.{1,2}/(.*/)?(${features})/`, message: 'Move the code to the feature, or let it provide it.' },
            keycloakThroughIndex,
          ],
        },
      ],
    },
  };
}

const keycloakThroughIndex = {
  regex: '(^|/)keycloak/.+',
  message: 'Use the keycloak module through what its index exports.',
};

const FEATURES = 'admin|dashboard|file|home|layout|notification|project|task|terms-and-policies|user';

export default defineConfig(
  { ignores: ['.angular/**', 'dist/**', 'out-tsc/**', 'coverage/**'] },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.strict,
      ...tseslint.configs.stylistic,
      ...angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      'no-restricted-syntax': effectRules,
      'no-restricted-imports': ['error', { patterns: [keycloakThroughIndex] }],
      // A component may be all template.
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
    },
  },
  {
    // The style of this code: every member says who may use it, and the name of an enumeration that it is one.
    files: ['**/*.ts'],
    rules: {
      '@typescript-eslint/explicit-member-accessibility': [
        'error',
        {
          accessibility: 'explicit',
          overrides: { constructors: 'off' },
          ignoredMethodNames: ['ngOnChanges', 'ngOnInit', 'ngAfterViewInit', 'ngOnDestroy'],
        },
      ],
      '@typescript-eslint/naming-convention': ['error', { selector: 'enum', format: ['PascalCase'], suffix: ['Enum'] }],
    },
  },
  { files: ['src/**/*.ts'], ignores: ['**/*.spec.ts'], rules: selectors('app') },
  boundaries('src/app/core/**/*.ts', FEATURES),
  boundaries('src/app/shared/**/*.ts', `core|${FEATURES}`),
  {
    // A test takes an element it knows is there, and its host component is no part of the application.
    files: ['**/*.spec.ts'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@angular-eslint/component-selector': 'off',
    },
  },
  {
    files: ['**/*.html'],
    ignores: ['**/index.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
  },
  prettier,
  {
    // Comments only: Prettier keeps code to its width but never wraps a comment.
    files: ['**/*.{ts,mjs}'],
    plugins: { '@stylistic': stylistic },
    rules: {
      '@stylistic/max-len': ['error', { code: Number.MAX_SAFE_INTEGER, comments: 120, ignoreUrls: true }],
    },
  },
);
