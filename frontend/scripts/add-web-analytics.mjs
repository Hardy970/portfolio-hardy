import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const siteToken = '11cd2113378a4015819fc1a07f27e6cd';
const token = process.env.CLOUDFLARE_WEB_ANALYTICS_TOKEN?.trim() || siteToken;
if (!token) process.exit(0);

const directory = fileURLToPath(new URL('../dist/portfolio-hardy/browser/', import.meta.url));
const beacon = 'https://static.cloudflareinsights.com/beacon.min.js';
const options = JSON.stringify({ token })
  .replaceAll('&', '&amp;')
  .replaceAll("'", '&#39;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');
const snippet = `<script type="module" src="${beacon}" data-cf-beacon='${options}'></script>`;

const files = await readdir(directory, { recursive: true, withFileTypes: true });
const pages = files.filter(file => file.isFile() && file.name.endsWith('.html'));

await Promise.all(pages.map(async page => {
  const path = join(page.parentPath, page.name);
  const html = await readFile(path, 'utf8');
  if (html.includes(beacon)) return;

  await writeFile(path, html.replace('</body>', `${snippet}</body>`));
}));
