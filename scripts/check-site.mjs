import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const site = new URL('../site/', import.meta.url);
const read = path => readFile(new URL(path, site), 'utf8');
const sitemap = await read('sitemap.xml');
const links = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert(links.length > 0, 'The sitemap must contain pages.');
assert.equal(new Set(links).size, links.length, 'Sitemap links must be unique.');

for (const link of links) {
  const url = new URL(link);
  assert.equal(url.origin, 'https://gopathshala.pages.dev');
  const page = await read(url.pathname.slice(1) + 'index.html');
  assert(page.includes('href="' + link + '"'), 'Missing canonical URL for ' + link);
  assert.match(page, /<title>[^<]+<\/title>/i, 'Missing title for ' + link);
}

for (const file of ['_worker.js', '_routes.json', '_headers', 'robots.txt', 'ads.txt']) {
  assert((await read(file)).trim(), file + ' must be present.');
}
JSON.parse(await read('_routes.json'));
console.log('Verified ' + links.length + ' pages and the deployment files.');
