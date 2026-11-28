// يكتب www/version.json ليعرف التطبيق إذا كانت هناك نسخة أحدث
const fs = require('fs');
const pkg = require('../package.json');
const repo = process.env.GITHUB_REPOSITORY || '';
const v = { version: pkg.version, build: +(process.env.GITHUB_RUN_NUMBER || 0), notes: pkg.notes || '', apk: repo ? `https://github.com/${repo}/releases/latest/download/bayti.apk` : '' };
fs.writeFileSync('www/version.json', JSON.stringify(v));
console.log('version', v.version, 'build', v.build);
