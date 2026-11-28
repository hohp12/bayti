// ينسخ خط IBM Plex Sans Arabic داخل التطبيق ليعمل دون إنترنت
const fs = require('fs'), path = require('path');
const src = 'node_modules/@fontsource/ibm-plex-sans-arabic/files', dst = 'www/fonts';
if (!fs.existsSync(src)) { console.log('font package not installed, skipping'); process.exit(0); }
fs.mkdirSync(dst, { recursive: true });
for (const w of [400, 500, 600, 700]) {
  for (const sub of ['arabic', 'latin']) {
    const f = `ibm-plex-sans-arabic-${sub}-${w}-normal.woff2`;
    if (fs.existsSync(path.join(src, f))) fs.copyFileSync(path.join(src, f), path.join(dst, `plex-${sub}-${w}.woff2`));
  }
}
console.log('fonts copied');
