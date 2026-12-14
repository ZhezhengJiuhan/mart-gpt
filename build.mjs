import { build } from 'esbuild';
import { writeFile, readFile } from 'node:fs/promises';
import { paint } from './art.mjs';
if (process.argv.includes('--art')) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    const { tiles, data } = await page.evaluate(paint);
    await writeFile('art.png', Buffer.from(data.split(',')[1], 'base64'));
    await writeFile('src/tiles.js', 'export default ' + JSON.stringify(tiles, null, 0) + ';\n');
  } finally {
    await browser.close();
  }
}
const license = await readFile('THREE-LICENSE.txt', 'utf8');
await build({
  entryPoints: ['src/engine.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  // Escape embedded GLSL newlines so the vendor file stays compact in diffs.
  supported: { 'template-literal': false },
  banner: { js: '/*!\n' + license + '*/' },
  outfile: 'three.min.js',
});
if (process.argv.includes('--offline')) {
  const image = await readFile('art.png', 'base64');
  const app = await build({
    entryPoints: ['src/main.js'],
    write: false,
    bundle: true,
    minify: true,
    define: { INLINE_ART: JSON.stringify('data:image/png;base64,' + image) },
    banner: { js: '/*!\n' + license + '*/' },
  });
  const template = await readFile('index.html', 'utf8');
  const html = template
    .replace(/<script type="importmap">[\s\S]*?<\/script>/, '')
    .replace(
      /<script type="module"[^>]*><\/script>/,
      () => '<script>' + app.outputFiles[0].text + '</script>',
    );
  await writeFile('koyoi.html', html);
}
