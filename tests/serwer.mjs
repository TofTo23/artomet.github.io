// Lokalny podgląd strony pod tym samym adresem co na GitHub Pages:
// http://localhost:4173/artomet.github.io/
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const KATALOG = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PREFIKS = '/artomet.github.io';
const PORT = 4173;
const TYPY = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
};

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (!pathname.startsWith(`${PREFIKS}/`)) {
    res.writeHead(302, { location: `${PREFIKS}/` }).end();
    return;
  }
  try {
    let plik = resolve(join(KATALOG, decodeURIComponent(pathname.slice(PREFIKS.length))));
    if (plik !== KATALOG && !plik.startsWith(KATALOG + sep)) throw new Error('poza katalogiem');
    if ((await stat(plik)).isDirectory()) {
      if (!pathname.endsWith('/')) {
        res.writeHead(301, { location: `${pathname}/` }).end();
        return;
      }
      plik = join(plik, 'index.html');
    }
    const tresc = await readFile(plik);
    res.writeHead(200, { 'content-type': TYPY[extname(plik)] ?? 'application/octet-stream' }).end(tresc);
  } catch {
    res.writeHead(404, { 'content-type': TYPY['.html'] }).end(await readFile(join(KATALOG, '404.html')));
  }
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}${PREFIKS}/`));
