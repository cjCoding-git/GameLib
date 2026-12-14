import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
const htmlPath = path.resolve('src/Playground/index.html');
const outPath = path.resolve('dist/Playground.html');
const htmlDir = path.dirname(htmlPath);
let html = fs.readFileSync(htmlPath, 'utf8');
const scriptTagRegex = /<script\b([^>]*?)\bsrc=["']([^"']+)["']([^>]*)><\/script>/gi;
const matches = [...html.matchAll(scriptTagRegex)];
for (const match of matches) {
  const [fullTag, beforeSrc, src, afterSrc] = match;
  if (/^(https?:)?\/\//i.test(src)) continue;
  const entryPoint = path.resolve(htmlDir, src);
  const isModule = /\btype=["']module["']/i.test(beforeSrc + afterSrc);
  const result = await esbuild.build({
    entryPoints: [entryPoint],
    bundle: true,
    minify: true,
    write: false,
    format: isModule ? 'esm' : 'iife',
    loader: {
      '.glsl': 'text',
      '.include': 'text',
      '.txt': 'text'
    }
  });
  const bundledCode = result.outputFiles[0].text;
  const attrs = `${beforeSrc} ${afterSrc}`.trim();
  const openTag = attrs ? `<script ${attrs}>` : '<script>';
  const safeCode = bundledCode.replace(/<\/script>/gi, '<\\/script>');
  html = html.replace(fullTag, () => `${openTag}\n${safeCode}\n</script>`);
}
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, html, 'utf8');
console.log(`Built ${outPath} with ${matches.length} inlined script(s).`);
