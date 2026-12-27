const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const ts = require('typescript');

// OpenNext already calls this import only when its middleware cannot answer.
// Give Wrangler an explicit ES module rule so it does not inline the entire
// Next server into the entry module that handles every homepage request.
function workerEntry(source) {
  const dynamicImport = /import\((['"])\.\/server-functions\/default\/handler\.mjs\1\)/g;
  if (source.match(dynamicImport)?.length !== 1) {
    throw new Error('Expected one dynamic OpenNext server import. Check the adapter before deploying.');
  }
  // The entry is generated one directory below the original worker.js.
  return source.replace(/(from\s+['"])\.\//g, '$1../').replace(dynamicImport, 'import("./fallback.js")');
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
  // Node.js compatibility transforms on the server first. No deployment,
  // secrets, asset bindings, routes or triggers belong in this dry run.
  const settings = path.join(output, 'bundle-server.json');
  fs.writeFileSync(settings, JSON.stringify({
    name: 'server-module-build',
    main: 'fallback.mjs',
    compatibility_date: config.compatibility_date,
    compatibility_flags: config.compatibility_flags,
    minify: config.minify,
    upload_source_maps: false,
  }));
  fs.writeFileSync(path.join(output, 'fallback.mjs'),
    'export { handler } from "./server-functions/default/handler.mjs";\nexport default {};\n');
  const cli = path.join(path.dirname(require.resolve('wrangler/package.json')), 'bin/wrangler.js');
  execFileSync(process.execPath, [cli, 'deploy', '--dry-run', '--config', settings, '--outdir', entry], {
    stdio: 'inherit', windowsHide: true, cwd: root,
  });
  if (!fs.statSync(path.join(entry, 'fallback.js')).size) throw new Error('Empty OpenNext server module');
  fs.writeFileSync(path.join(entry, 'worker.js'), source);
  return entry;
}

module.exports = { bundleWorkerEntry, workerEntry };
