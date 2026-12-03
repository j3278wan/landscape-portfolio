import { build } from 'esbuild';
import { copyFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const vendor = path.join(root, 'dist/vendor');
await mkdir(vendor, { recursive: true });
await build({
  absWorkingDir: here,
  entryPoints: [path.join(root, 'src/lanyard/lanyard.js')],
  nodePaths: [path.join(here, 'node_modules')],
  outfile: path.join(vendor, 'lanyard.js'),
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  minify: true,
  legalComments: 'eof',
  banner: {
    js: '/*! Portfolio Lanyard: adapted from user-supplied React Bits Lanyard. React Bits license: ../assets/REACT-BITS-LICENSE.txt. THREE r180: ./THREE-LICENSE.txt. Source/rebuild: src/lanyard and tools/lanyard. */'
  }
});
await copyFile(path.join(here, 'node_modules/three/LICENSE'), path.join(vendor, 'THREE-LICENSE.txt'));
console.log('Built dist/vendor/lanyard.js and copied the THREE license.');
