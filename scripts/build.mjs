import { build } from 'esbuild';

// Three.js is not bundled: index.html maps "three" and "three/addons/" to the
// jsDelivr CDN through an import map, so these imports stay external.
await build({
  entryPoints: ['src/main.ts'],
  outfile: 'dist/bundle.js',
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: ['es2022'],
  external: ['three', 'three/addons/*'],
  legalComments: 'inline',
  logLevel: 'info',
});
