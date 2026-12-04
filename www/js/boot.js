/* ---------- boot ---------- */
loadLocal();
if(CFG&&window.FB){try{const r=FB.init(CFG);FS=r.db;AUTH=r.auth;FBAPP=r.app;MODE='cloud';COLS.forEach(c=>S[c]=[]);
    try{AUTH.languageCode=EN()?'en':'ar'}catch(_){}
    FB.onAuthStateChanged(AUTH,u=>{const was=UID;AUTHED=true;FUSER=u;const ok=u&&verifiedU(u);UID=ok?u.uid:null;if(UID!==was)cloudStart();draw()})}
  catch(e){FBERR='تحقق من إعدادات Firebase في ملف config.js ('+(e&&(e.code||e.message))+')'}}
else if(CFG)FBERR='مكتبة Firebase غير موجودة (vendor/fb.js). ابنِ المشروع عبر GitHub كما في الدليل.';
draw();
