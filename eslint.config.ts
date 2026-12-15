import js from '@eslint/js';
import oxlint from 'eslint-plugin-oxlint';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['dist/', 'node_modules/']),
  js.configs.recommended,
  tseslint.configs.recommended,
  // Must be last: turns off ESLint rules that oxlint already covers.
  ...oxlint.buildFromOxlintConfigFile('./.oxlintrc.json'),
);
