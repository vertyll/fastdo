import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import { defineConfig } from 'eslint/config';
import stylistic from '@stylistic/eslint-plugin';

export default defineConfig(
  {
    ignores: ['.angular/**', 'dist/**', 'node_modules/**', '.vscode/**', 'coverage/**'],
  },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommended,
      ...tseslint.configs.stylistic,
      ...angular.configs.tsRecommended,
      eslintPluginPrettierRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "CallExpression[callee.name='effect']:not(MethodDefinition[kind='constructor'] *)",
          message:
            "Angular signals 'effect()' must be initialized inside the constructor to ensure proper injection context and consistent architecture.",
        },
        {
          selector: "CallExpression[callee.name='effect'] > ArrowFunctionExpression > BlockStatement[body.length>1]",
          message:
            "Don't put complex logic inside effect(). Extract it to a private method (e.g., effect(() => this.handleChanges())).",
        },
      ],

      'prettier/prettier': 'error',

      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '(^|/)keycloak/.+',
              message: 'Use the keycloak module through what its index exports.',
            },
          ],
        },
      ],

      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'app',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        [
          { type: 'element', prefix: 'app', style: 'kebab-case' },
          // A component on an element that has to stay what it is, such as an `svg`.
          { type: 'attribute', prefix: 'app', style: 'camelCase' },
        ],
      ],
      '@angular-eslint/prefer-inject': 'off',
      '@angular-eslint/no-output-on-prefix': 'warn',
      '@angular-eslint/no-output-native': 'warn',
      '@angular-eslint/prefer-on-push-component-change-detection': 'warn',
      '@angular-eslint/use-lifecycle-interface': 'error',
      '@angular-eslint/contextual-lifecycle': 'error',
      '@angular-eslint/no-input-rename': 'error',
      '@angular-eslint/no-output-rename': 'error',

      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-inferrable-types': 'off',
      '@typescript-eslint/consistent-type-definitions': 'off',
      '@typescript-eslint/consistent-indexed-object-style': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/array-type': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      '@typescript-eslint/explicit-function-return-type': [
        'warn',
        {
          allowExpressions: true,
          allowTypedFunctionExpressions: true,
          allowHigherOrderFunctions: true,
        },
      ],
      '@typescript-eslint/explicit-member-accessibility': [
        'error',
        {
          accessibility: 'explicit',
          overrides: {
            constructors: 'off',
          },
          ignoredMethodNames: [
            'ngOnChanges',
            'ngOnInit',
            'ngDoCheck',
            'ngAfterContentInit',
            'ngAfterContentChecked',
            'ngAfterViewInit',
            'ngAfterViewChecked',
            'ngOnDestroy',
          ],
        },
      ],
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: 'enum',
          format: ['PascalCase'],
          suffix: ['Enum'],
        },
      ],
    },
  },
  {
    files: ['**/*.html'],
    extends: [
      ...angular.configs.templateRecommended,
      ...angular.configs.templateAccessibility,
      eslintPluginPrettierRecommended,
    ],
    rules: {
      'prettier/prettier': 'error',
    },
  },
  {
    // core serves every feature, so it imports none: a feature depends on core, never the reverse.
    files: ['src/app/core/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '(^|/)keycloak/.+',
              message: 'Use the keycloak module through what its index exports.',
            },
            {
              regex:
                '^(\\.{1,2}/|src/app/)(.*/)?(admin|dashboard|file|home|layout|notification|project|task|terms-and-policies|user)/',
              message:
                'core and shared import no feature; move the code into the feature, or let the feature provide it.',
            },
          ],
        },
      ],
    },
  },
  {
    // shared sits below core and every feature, so it imports neither.
    files: ['src/app/shared/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '(^|/)keycloak/.+',
              message: 'Use the keycloak module through what its index exports.',
            },
            {
              regex:
                '^(\\.{1,2}/|src/app/)(.*/)?(admin|dashboard|file|home|layout|notification|project|task|terms-and-policies|user)/',
              message:
                'core and shared import no feature; move the code into the feature, or let the feature provide it.',
            },
            {
              regex: '^(\\.{1,2}/|src/app/)(.*/)?core/',
              message: 'shared sits below core; move the code into shared, or let core provide it.',
            },
          ],
        },
      ],
    },
  },
  {
    // Comments only, as Prettier keeps code to its width but never wraps a comment; last, as the Prettier config
    // turns line length off.
    plugins: { '@stylistic': stylistic },
    rules: {
      '@stylistic/max-len': ['error', { code: Number.MAX_SAFE_INTEGER, comments: 120, ignoreUrls: true }],
    },
  },
);
