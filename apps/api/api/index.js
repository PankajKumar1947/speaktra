/* eslint-disable @typescript-eslint/no-require-imports, no-undef -- CommonJS Vercel entrypoint */
// Vercel serverless entrypoint.
//
// `yarn build` runs `nest build` (webpack), which bundles src/ *and* the
// workspace-only `@repo/schema` TS package into dist/. The raw-TS workspace
// package cannot be resolved by @vercel/node's tracer at runtime, so we ship
// the self-contained webpack bundle and boot it here.
//
// dist/main.js calls `app.listen()` at the end of Nest bootstrap. In a
// serverless runtime we don't want to bind a fixed port; instead we intercept
// the underlying http.Server, start it on an ephemeral localhost port, and
// forward each Lambda request to that server's request listener (the Express
// app), which is exactly what a Node HTTP handler expects.

const http = require('http');

let serverPromise = null;

function getServer() {
  if (!serverPromise) {
    serverPromise = new Promise((resolve, reject) => {
      const originalListen = http.Server.prototype.listen;

      http.Server.prototype.listen = function patchedListen() {
        http.Server.prototype.listen = originalListen;
        try {
          // Bind on an ephemeral port; the callback (if any) is invoked by Node.
          originalListen.call(this, 0, '127.0.0.1');
          resolve(this);
        } catch (err) {
          reject(err);
        }
        return this;
      };

      try {
        // Executes Nest bootstrap() -> app.listen() -> patchedListen above.
        require('../dist/main.js');
      } catch (err) {
        http.Server.prototype.listen = originalListen;
        reject(err);
      }
    });
  }
  return serverPromise;
}

module.exports = async function handler(req, res) {
  const server = await getServer();

  // Restore the original request path if Vercel rewrote it to the function.
  const originalPath = req.headers['x-vercel-original-path'];
  if (typeof originalPath === 'string' && originalPath.startsWith('/')) {
    req.url = originalPath;
  }

  // Express app is the server's 'request' listener; invoke it like Node does.
  server.emit('request', req, res);
};
