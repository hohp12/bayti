// يكتب www/version.json ليعرف التطبيق إذا كانت هناك نسخة أحدث
// build: رقم البناء (يزيد مع كل رفع) — native: مستوى الجزء الأصلي من أندرويد (يُرفع يدوياً في package.json عند تغيير الإضافات)
const fs = require('fs');
const pkg = require('../package.json');
const repo = process.env.GITHUB_REPOSITORY || '';
const [owner, name] = repo.split('/');
const pages = owner ? `https://${owner.toLowerCase()}.github.io/${name}/` : '';
const v = {
  version: pkg.version,
  build: +(process.env.GITHUB_RUN_NUMBER || 0),
  native: pkg.nativeLevel || 1,
  notes: pkg.notes || '',
  apk: repo ? `https://github.com/${repo}/releases/latest/download/bayti.apk` : '',
  bundle: pages ? pages + 'bundle.zip' : ''
};
fs.writeFileSync('www/version.json', JSON.stringify(v));
console.log('version', v.version, 'build', v.build, 'native', v.native);
