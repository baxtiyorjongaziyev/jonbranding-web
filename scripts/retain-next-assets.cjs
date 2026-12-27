const fs = require('node:fs');
const path = require('node:path');

// Keep the public files a browser may still be requesting from the last HTML.
// Never copy build manifests, source maps, documents or server code.
function copyPublicFiles(source, target) {
  let copied = 0;
  for (const item of fs.readdirSync(source, { withFileTypes: true })) {
    const from = path.join(source, item.name);
    const to = path.join(target, item.name);
    if (item.isDirectory()) {
      copied += copyPublicFiles(from, to);
    } else if (item.isFile() && /[0-9a-f]{16}(?:-s(?:\.p)?)?\.(?:js|css|woff2)$/.test(item.name)) {
      if (fs.existsSync(to)) continue;
      fs.mkdirSync(target, { recursive: true });
      fs.copyFileSync(from, to, fs.constants.COPYFILE_EXCL);
      copied++;
    }
  }
  return copied;
}

function retainNextAssets(root) {
  const output = path.join(root, '.open-next');
  const assets = path.join(output, 'assets', '_next', 'static');
  const snapshot = path.join(output, 'public-static-snapshot');
  const previous = path.join(output, 'prior-public-static');
  const restored = fs.existsSync(snapshot);
  if (restored) {
    if (!fs.lstatSync(snapshot).isDirectory()) throw new Error('Unexpected static cache path');
    fs.renameSync(snapshot, previous);
  }
  // Publish the clean snapshot only after a successful deployment. Taking it
  // before merging prevents stale files from accumulating across releases.
  const current = copyPublicFiles(assets, snapshot);
  const retained = restored ? copyPublicFiles(previous, assets) : 0;
  return { current, retained };
}

module.exports = { retainNextAssets };
if (require.main === module) {
  console.log('Public Next assets', retainNextAssets(path.resolve(__dirname, '..')));
}
