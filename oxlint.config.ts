import { defineConfig } from 'oxlint';

/**
 * TypeScript and React rules, on top of the project's own in test/architecture (folders, sizes, names).
 * Every rule here is an error: `npm test` fails on it.
 */
export default defineConfig({
  plugins: ['react', 'typescript', 'jsx-a11y', 'oxc'],
  // Still alpha in Oxlint; it adds the cases of https://react.dev/learn/you-might-not-need-an-effect.
  jsPlugins: ['eslint-plugin-react-you-might-not-need-an-effect'],
  options: { typeAware: true, reportUnusedDisableDirectives: 'error' },
  categories: { correctness: 'error' },
  rules: {
    // Effects
    'react/rules-of-hooks': 'error',
    'react/exhaustive-deps': 'error',
    'react/set-state-in-effect': 'error',
    'react-you-might-not-need-an-effect/no-derived-state': 'error',
    'react-you-might-not-need-an-effect/no-chain-state-updates': 'error',
    'react-you-might-not-need-an-effect/no-event-handler': 'error',
    'react-you-might-not-need-an-effect/no-adjust-state-on-prop-change': 'error',
    'react-you-might-not-need-an-effect/no-reset-all-state-on-prop-change': 'error',
    'react-you-might-not-need-an-effect/no-pass-live-state-to-parent': 'error',
    'react-you-might-not-need-an-effect/no-pass-data-to-parent': 'error',
    'react-you-might-not-need-an-effect/no-external-store-subscription': 'error',
    'react-you-might-not-need-an-effect/no-initialize-state': 'error',
    // Rendering
    'react/purity': 'error',
    'react/refs': 'error',
    'react/immutability': 'error',
    'react/set-state-in-render': 'error',
    // Types
    'typescript/no-explicit-any': 'error',
    'typescript/no-non-null-assertion': 'error',
    'typescript/no-unsafe-argument': 'error',
    'typescript/no-unsafe-assignment': 'error',
    'typescript/no-unsafe-call': 'error',
    'typescript/no-unsafe-member-access': 'error',
    'typescript/no-unsafe-return': 'error',
    'typescript/no-floating-promises': 'error',
    'typescript/no-misused-promises': 'error',
    'typescript/no-deprecated': 'error',
    // Accessibility
    'jsx-a11y/prefer-tag-over-role': 'error',
  },
  overrides: [
    {
      // A test reads answers it has just asked for: a wrong guess there fails the test by itself.
      files: ['test/**'],
      rules: {
        'typescript/no-explicit-any': 'off',
        'typescript/no-non-null-assertion': 'off',
        'typescript/no-unsafe-argument': 'off',
        'typescript/no-unsafe-assignment': 'off',
        'typescript/no-unsafe-call': 'off',
        'typescript/no-unsafe-member-access': 'off',
        'typescript/no-unsafe-return': 'off',
      },
    },
  ],
  ignorePatterns: ['dist', '.cloudflare', '.wrangler'],
});
