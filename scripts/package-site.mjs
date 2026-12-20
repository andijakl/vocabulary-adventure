import { cp, mkdir, rm } from 'node:fs/promises';

const outputDirectory = '_site';

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });

await Promise.all([
  cp('index.html', `${outputDirectory}/index.html`),
  cp('assets', `${outputDirectory}/assets`, { recursive: true }),
  cp('dist', `${outputDirectory}/dist`, { recursive: true }),
  cp('LICENSES.txt', `${outputDirectory}/LICENSES.txt`),
]);

console.log(`Static site written to ${outputDirectory}/`);
