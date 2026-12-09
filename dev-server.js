// Tiny static file server for local preview. No dependencies, no build step.
// Usage: node dev-server.js [port]
// Serves this folder, opens the browser, and logs each request.

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const ROOT = path.resolve(process.env.ROOT || __dirname); // serve.cmd points this at site/dist
const START_PORT = Number(process.argv[2] || process.env.PORT || 8000);
const MAX_TRIES = 20;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp4': 'video/mp4',
  '.pdf': 'application/pdf',
};

function send(res, status, body, type) {
  res.writeHead(status, {
    'Content-Type': type || 'text/plain; charset=utf-8',
    'Cache-Control': 'no-cache',
  });
  res.end(body);
}

function openBrowser(url) {
  try {
    const child = spawn('cmd', ['/c', 'start', '""', url], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    });
    child.unref();
  } catch (err) {
    console.log('Open this in your browser: ' + url);
  }
}

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch (err) {
    return send(res, 400, 'Bad request');
  }

  // Resolve inside ROOT only; refuse anything that escapes it.
  const target = path.resolve(ROOT, '.' + urlPath);
  const relative = path.relative(ROOT, target);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    console.log('403 ' + urlPath);
    return send(res, 403, 'Forbidden');
  }

  fs.stat(target, (err, stat) => {
    if (err) {
      console.log('404 ' + urlPath);
      return send(res, 404, 'Not found: ' + urlPath, 'text/plain; charset=utf-8');
    }

    if (stat.isDirectory()) {
      const index = path.join(target, 'index.html');
      if (fs.existsSync(index)) return serveFile(index, urlPath, res);
      // directory listing, for folders without an index
      return fs.readdir(target, { withFileTypes: true }, (e, entries) => {
        if (e) return send(res, 500, 'Cannot list folder');
        const items = entries
          .map((entry) => {
            const name = entry.name + (entry.isDirectory() ? '/' : '');
            const href = path.posix.join(urlPath, encodeURIComponent(entry.name)) + (entry.isDirectory() ? '/' : '');
            return `<li><a href="${href}">${name}</a></li>`;
          })
          .join('\n');
        send(
          res,
          200,
          `<!doctype html><meta charset="utf-8"><title>${urlPath}</title><h1>${urlPath}</h1><ul>${items}</ul>`,
          'text/html; charset=utf-8',
        );
        console.log('200 ' + urlPath + ' (listing)');
      });
    }

    serveFile(target, urlPath, res);
  });
});

function serveFile(file, urlPath, res) {
  const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 500, 'Cannot read file');
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
    res.end(data);
    console.log('200 ' + urlPath);
  });
}

let attempt = 0;

function listen(port) {
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && attempt < MAX_TRIES) {
      attempt += 1;
      console.log('Port ' + port + ' is busy, trying ' + (port + 1) + '...');
      return listen(port + 1);
    }
    console.error('Server error: ' + err.message);
    process.exit(1);
  });

  server.listen(port, '127.0.0.1', () => {
    const url = 'http://localhost:' + port + '/';
    console.log('');
    console.log('  Serving: ' + ROOT);
    console.log('  Open:    ' + url);
    console.log('');
    console.log('  Keep this window open while you work. Press Ctrl+C to stop.');
    console.log('');
    openBrowser(url);
  });
}

listen(START_PORT);
