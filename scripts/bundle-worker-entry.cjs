const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const ts = require('typescript');

// The outer security worker can serve a public template before OpenNext runs.
// Keep the middleware out of that path and preserve the adapter's own lazy
// server import. Reject adapter changes instead of silently losing a handler.
function workerEntry(source) {
  const dynamicImport = /import\((['"])\.\/server-functions\/default\/handler\.mjs\1\)/g;
  const middleware = /import\s*\{\s*handler as middlewareHandler\s*\}\s*from\s*(['"])\.\/middleware\/handler\.mjs\1;/g;
  const fetchEntry = /async fetch\(request, env, ctx\) \{/g;
  if ([dynamicImport, middleware, fetchEntry].some(pattern => source.match(pattern)?.length !== 1)) {
    throw new Error('Unexpected OpenNext worker structure. Check the adapter before deploying.');
  }
  // The entry is generated one directory below the original worker.js.
  return source.replace(middleware, '')
    .replace(/(from\s+['"])\.\//g, '$1../')
    .replace(fetchEntry, '$&\n        const { handler: middlewareHandler } = await import("./middleware-lazy.js");')
    .replace(dynamicImport, 'import("./fallback.js")');
}

function bundleWorkerEntry(root) {
  const output = path.join(root, '.open-next');
  const entry = path.join(output, 'entry');
  const configPath = path.join(root, 'wrangler.jsonc');
  const { config, error } = ts.parseConfigFileTextToJson(configPath, fs.readFileSync(configPath, 'utf8'));
  if (error || !config.compatibility_date) throw new Error('Cannot read the Worker compatibility settings');
  const source = workerEntry(fs.readFileSync(path.join(output, 'worker.js'), 'utf8'));
  fs.mkdirSync(entry, { recursive: true });

  // Additional modules go to the runtime verbatim. Use Wrangler's normal
  // Node.js compatibility transforms on each lazy module. No deployment,
  // secrets, asset bindings, routes or triggers belong in this dry run.
  const cli = path.join(path.dirname(require.resolve('wrangler/package.json')), 'bin/wrangler.js');
  for (const [name, handler] of [
    ['fallback', './server-functions/default/handler.mjs'],
    ['middleware-lazy', './middleware/handler.mjs'],
  ]) {
    const settings = path.join(output, 'bundle-' + name + '.json');
    const main = name + '.mjs';
    fs.writeFileSync(settings, JSON.stringify({
      name: name + '-module-build',
      main,
      compatibility_date: config.compatibility_date,
      compatibility_flags: config.compatibility_flags,
      minify: config.minify,
      upload_source_maps: false,
    }));
    fs.writeFileSync(path.join(output, main),
      'export { handler } from "' + handler + '";\nexport default {};\n');
    const dest = path.join(output, 'bundle-' + name);
    execFileSync(process.execPath, [cli, 'deploy', '--dry-run', '--config', settings, '--outdir', dest], {
      stdio: 'inherit', windowsHide: true, cwd: root,
    });
    const built = path.join(dest, name + '.js');
    if (!fs.statSync(built).size) throw new Error('Empty OpenNext module: ' + name);
    fs.copyFileSync(built, path.join(entry, name + '.js'));
  }
  fs.writeFileSync(path.join(entry, 'worker.js'), source);
  return entry;
}

module.exports = { bundleWorkerEntry, workerEntry };
