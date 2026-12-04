// Copies only the files needed to deploy the site into ./build and minifies its CSS/JS
import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { join, basename, extname } from 'node:path';
import { transformSync } from 'esbuild';

const root = process.cwd();
const out = join(root, 'build');

// Runtime asset folders (scss/src, img-TF, video-TF are dev/package-only)
const assetDirs = ['css', 'fonts', 'img', 'js', 'video'];

// style.min.css is only a dev convenience; build/ minifies style.css itself
const skipFiles = new Set(['style.min.css']);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const pages = readdirSync(root).filter((f) => f.endsWith('.html'));
for (const page of pages) cpSync(join(root, page), join(out, page));

for (const dir of assetDirs) {
  const src = join(root, 'assets', dir);
  if (!existsSync(src)) continue;
  cpSync(src, join(out, 'assets', dir), {
    recursive: true,
    filter: (file) => !skipFiles.has(basename(file)) && !file.endsWith('.map'),
  });
}

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]
  );

let minified = 0;
for (const file of walk(join(out, 'assets'))) {
  const ext = extname(file);
  if (!['.css', '.js'].includes(ext)) continue;
  const code = readFileSync(file, 'utf8');
  const result = transformSync(code, { loader: ext.slice(1), minify: true, legalComments: 'none' });
  // Strip sourceMappingURL comments since .map files are not shipped
  writeFileSync(file, result.code.replace(/\n?\/[/*]# sourceMappingURL=.*$/gm, ''));
  minified++;
}

console.log(`Build ready: ${pages.length} pages, ${minified} CSS/JS files minified -> build/`);
