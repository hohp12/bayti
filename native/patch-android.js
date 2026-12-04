// يضيف إلى مشروع أندرويد: الكاميرا والميكروفون، المشاركة من الواتساب، وقراءة إشعارات البنك
const fs = require('fs'), path = require('path');
const app = 'android/app/src/main';
const mf = path.join(app, 'AndroidManifest.xml');
let m = fs.readFileSync(mf, 'utf8');
const perms = ['android.permission.CAMERA', 'android.permission.RECORD_AUDIO', 'android.permission.MODIFY_AUDIO_SETTINGS'];
for (const p of perms) if (!m.includes(p)) m = m.replace('</manifest>', `    <uses-permission android:name="${p}" />\n</manifest>`);
if (!m.includes('android.hardware.camera')) m = m.replace('</manifest>', '    <uses-feature android:name="android.hardware.camera" android:required="false" />\n</manifest>');
if (!m.includes('BankListener')) m = m.replace('</application>', `        <service android:name=".BankListener" android:label="بيتي" android:exported="true" android:permission="android.permission.BIND_NOTIFICATION_LISTENER_SERVICE">
            <intent-filter><action android:name="android.service.notification.NotificationListenerService" /></intent-filter>
        </service>
    </application>`);
if (!m.includes('android.intent.action.SEND')) m = m.replace(/(<activity[\s\S]*?android:name="\.MainActivity"[\s\S]*?>)/, `$1
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="text/plain" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="image/*" />
            </intent-filter>`);
if (!m.includes('android:launchMode')) m = m.replace(/android:name="\.MainActivity"/, 'android:name=".MainActivity"\n            android:launchMode="singleTask"');
fs.writeFileSync(mf, m);
const dst = path.join(app, 'java/om/bayti/home');
fs.mkdirSync(dst, { recursive: true });
for (const f of ['MainActivity.java', 'BaytiNativePlugin.java', 'BankListener.java']) fs.copyFileSync(path.join('native/android', f), path.join(dst, f));
console.log('Android project patched');
// رقم الإصدار: مستوى الجزء الأصلي × 10000 + رقم البناء، حتى يعرف التطبيق هل يكفيه تحديث داخلي أم يحتاج تنزيل التطبيق
const pkg = require('../package.json');
const run = +(process.env.GITHUB_RUN_NUMBER || 1) % 10000;
const code = (pkg.nativeLevel || 1) * 10000 + run;
const gradle = 'android/app/build.gradle';
let g = fs.readFileSync(gradle, 'utf8');
g = g.replace(/versionCode\s+\d+/, 'versionCode ' + code).replace(/versionName\s+"[^"]*"/, `versionName "${pkg.version}"`);
fs.writeFileSync(gradle, g);
console.log('versionCode', code);
// توقيع ثابت لكل نسخة من ملف keys/debug.keystore — بدونه قد يوقّع GitHub كل نسخة بمفتاح عشوائي فيرفض الجوال التحديث
if (!g.includes('signingConfigs.bayti')) {
  g = fs.readFileSync(gradle, 'utf8');
  g = g.replace(/android\s*\{/, `android {
    signingConfigs {
        bayti {
            storeFile file("\${rootDir}/../keys/debug.keystore")
            storePassword "android"
            keyAlias "androiddebugkey"
            keyPassword "android"
        }
    }
    buildTypes {
        debug { signingConfig signingConfigs.bayti }
    }`);
  fs.writeFileSync(gradle, g);
  console.log('signing: fixed key');
}
