import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: {
    'bin/sm': 'bin/sm.ts',
  },
  format: ['esm'],
  fixedExtension: false,
  target: 'node24',
  platform: 'node',
  splitting: true,
  sourcemap: true,
  clean: true,
  dts: false,
  banner: {
    js: '#!/usr/bin/env node',
  },
  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
  deps: {
    neverBundle: ['node:sqlite'],
  },
});
