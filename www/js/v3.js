/* ================= v3: verified accounts, onboarding, roles & workers, manager delete, OTA updates, AI check ================= */
const MAX_PLACES=5;
EXC0.salary='رواتب العمال';
const CURS=[['OMR','ر.ع.','OMR',3],['SAR','ر.س','SAR',2],['AED','د.إ','AED',2],['KWD','د.ك','KWD',3],['QAR','ر.ق','QAR',2],['BHD','د.ب','BHD',3],['EGP','ج.م','EGP',2],['JOD','د.أ','JOD',3],['USD','$','USD',2],['EUR','€','EUR',2],['GBP','£','GBP',2],['INR','₹','INR',2],['PKR','Rs','PKR',2],['TRY','₺','TRY',2],['MAD','د.م','MAD',2]];
const curOpts=()=>CURS.map(c=>[c[0],c[0]+' — '+c[1]]);

/* ---------- 1. verified accounts only ---------- */
function verifiedU(u){return !!u&&(u.emailVerified||(u.providerData||[]).some(p=>p&&p.providerId&&p.providerId!=='password'))}
Object.assign(AERR,{'auth/popup-closed-by-user':L('أُغلقت نافذة Google قبل الإكمال','The Google window was closed'),'auth/popup-blocked':L('المتصفح منع نافذة Google. اسمح بالنوافذ المنبثقة','The browser blocked the Google window'),'auth/unauthorized-domain':L('هذا العنوان غير مسموح في Firebase (Authorized domains)','This domain is not authorised in Firebase'),'auth/account-exists-with-different-credential':L('هذا البريد مسجل بطريقة دخول أخرى','This email uses another sign-in method')});
ui.auth=ui.auth||'in';
authDo=async function(k){const em=($('#le')?.value||'').trim(),pw=$('#lp')?.value||'';
  if(k!=='reset'&&(!em||!pw)){toast(L('اكتب البريد وكلمة المرور','Enter email and password'));return}if(k==='reset'&&!em){toast(L('اكتب بريدك أولاً','Enter your email first'));return}
  try{AUTH.languageCode=EN()?'en':'ar'}catch(_){}
  try{if(k==='in')await FB.signInWithEmailAndPassword(AUTH,em,pw);
    else if(k==='up'){const pw2=$('#lp2')?.value||'';if(pw.length<8){toast(L('كلمة المرور ٨ أحرف على الأقل','Password must be at least 8 characters'));return}if(pw!==pw2){toast(L('كلمتا المرور غير متطابقتين','Passwords do not match'));return}
      const c=await FB.createUserWithEmailAndPassword(AUTH,em,pw);try{await FB.sendEmailVerification(c.user);lsSet('bayt-versent',String(Date.now()))}catch(_){}}
    else{await FB.sendPasswordResetEmail(AUTH,em);toast(L('أرسلنا رابط تغيير كلمة المرور إلى بريدك','We emailed you a reset link'))}}
  catch(e){toast(AERR[e&&e.code]||L('تعذر الدخول','Could not sign in')+' ('+(e&&e.code||'')+')')}};
A.authTab=k=>{ui.auth=k;draw()};
A.google=async()=>{try{await FB.signInWithPopup(AUTH,FB.googleProvider())}catch(e){toast(AERR[e&&e.code]||L('تعذر الدخول بحساب Google','Google sign-in failed')+' ('+(e&&e.code||'')+')')}};
const canGoogle=()=>!NATIVE&&window.FB&&typeof FB.signInWithPopup==='function';
loginView=function(){const up=ui.auth==='up';
  return `<div class="welcome auth"><div class="hero"><img src="icons/icon-192.png" alt="" class="logo"><h1>${L('بيتي','Bayti')}</h1><p>${L('إدارة المنزل والأماكن مع العائلة والعاملين، في مكان واحد.','Run your home and places with family and staff, in one place.')}</p></div>
  <div class="card"><div class="seg wide">${[['in',L('تسجيل الدخول','Sign in')],['up',L('حساب جديد','New account')]].map(([k,l])=>`<button data-a="authTab" data-id="${k}" class="${ui.auth===k?'on':''}">${l}</button>`).join('')}</div>
  <form class="fm" id="lf" style="margin-top:12px"><label class="f"><span>${L('البريد الإلكتروني','Email')}</span><input id="le" type="email" required autocomplete="email" dir="ltr"></label>
  <label class="f"><span>${L('كلمة المرور','Password')}</span><input id="lp" type="password" required minlength="6" autocomplete="${up?'new-password':'current-password'}" dir="ltr"></label>
  ${up?`<label class="f"><span>${L('أعد كتابة كلمة المرور','Repeat password')}</span><input id="lp2" type="password" required autocomplete="new-password" dir="ltr"></label>`:''}
  <div class="btns">${up?`<button class="btn" type="button" data-a="signUp">${L('إنشاء الحساب','Create account')}</button>`:`<button class="btn" type="submit">${L('دخول','Sign in')}</button><button class="btn ghost sm" type="button" data-a="resetPw">${L('نسيت كلمة المرور','Forgot password')}</button>`}</div></form>
  ${canGoogle()?`<div class="or"><span>${L('أو','or')}</span></div><button class="btn ghost gbtn" data-a="google"><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M45 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.8-2 5.1-4.4 6.7v5.6h7.1c4.2-3.8 6.5-9.5 6.5-16.3z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7.1-5.6c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.6-3.9-12.3-9.1H4.4v5.7C8 41.1 15.4 46 24 46z"/><path fill="#FBBC05" d="M11.7 28.1c-.4-1.3-.7-2.7-.7-4.1s.3-2.8.7-4.1v-5.7H4.4A22 22 0 0 0 2 24c0 3.5.8 6.9 2.4 9.8z"/><path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.2 29.9 2 24 2 15.4 2 8 6.9 4.4 14.2l7.3 5.7c1.7-5.2 6.6-9.1 12.3-9.1z"/></svg>${L('المتابعة بحساب Google','Continue with Google')}</button>`:''}
  <p class="note">🔒 ${L('الدخول بحسابات موثّقة فقط: نرسل رابط تأكيد إلى بريدك قبل أن تصل إلى أي بيانات.','Verified accounts only: we email you a confirmation link before any data is reachable.')}</p></div></div>`};
function verifyView(){const em=FUSER?.email||'';
  return `<div class="welcome"><div class="card" style="text-align:center"><div style="font-size:44px">✉️</div><h1>${L('أكّد بريدك الإلكتروني','Confirm your email')}</h1>
  <p>${L('أرسلنا رابط تأكيد إلى','We sent a confirmation link to')} <b dir="ltr">${esc(em)}</b>. ${L('افتح الرابط من بريدك (وتفقد مجلد الرسائل غير المرغوب فيها)، ثم ارجع واضغط «أكّدت».','Open it (check spam too), then come back and tap “I confirmed”.')}</p>
  <div class="btns" style="justify-content:center;margin-top:12px">${btn(L('✓ أكّدت بريدي','✓ I confirmed'),'checkVer')}${btn(L('إعادة الإرسال','Resend'),'resendVer','','ghost')}${btn(L('خروج','Sign out'),'signOut','','ghost sm')}</div>
  <p class="note">${L('هذا يضمن أن كل حساب في التطبيق حقيقي وموثّق.','This makes sure every account in the app is real.')}</p></div></div>`}
A.resendVer=async()=>{const t=+lsGet('bayt-versent')||0;if(Date.now()-t<60e3){toast(L('انتظر دقيقة قبل إعادة الإرسال','Wait a minute before resending'));return}
  try{await FB.sendEmailVerification(FUSER);lsSet('bayt-versent',String(Date.now()));toast(L('أُرسل الرابط مرة أخرى','Link sent again'))}catch(e){toast(AERR[e&&e.code]||L('تعذر الإرسال الآن','Could not send now'))}};
A.checkVer=async()=>{try{await FUSER.reload();FUSER=AUTH.currentUser||FUSER;if(verifiedU(FUSER)){await FUSER.getIdToken(true);UID=FUSER.uid;cloudStart();toast(L('✓ تم التأكيد','✓ Confirmed'));draw()}else toast(L('لم يتأكد بعد. افتح الرابط من بريدك أولاً','Not confirmed yet — open the link in your email'))}catch(e){toast(L('تعذر التحقق الآن','Could not check now'))}};
if(window.FB&&CFG)document.addEventListener('visibilitychange',()=>{if(!document.hidden&&FUSER&&!verifiedU(FUSER))A.checkVer()});

/* ---------- 2. onboarding: manager or invite ---------- */
const myOwned=()=>S.homes.filter(h=>!h.archived&&(MODE==='cloud'?(h.owners||[]).includes(UID)||S.members.some(m=>m.homeId===h.id&&m.uid===UID&&m.roleId==='owner'):S.members.some(m=>m.homeId===h.id&&m.roleId==='owner')));
function newPlaceForm(first){if(myOwned().length>=MAX_PLACES){modal(L('وصلت للحد الأعلى','Limit reached'),`<p>${L(`يمكنك إدارة ${N(MAX_PLACES)} أماكن كحد أعلى في هذه النسخة. أرشف أو احذف مكاناً لتضيف غيره.`,`You can manage up to ${N(MAX_PLACES)} places in this version. Archive or delete one to add another.`)}</p>`);return}
  openForm({title:first?L('أنشئ مكانك','Create your place'):L('مكان جديد','New place'),top:`<p class="note">${L('سمِّه كما تحب: بيت العائلة، المزرعة، الشاليه، شقة الإيجار…','Name it as you like: Family house, Farm, Chalet, Rental flat…')} · ${L(`حتى ${N(MAX_PLACES)} أماكن، لكل مكان بياناته وأفراده.`,`Up to ${N(MAX_PLACES)} places, each with its own data and people.`)}</p>`,
    fields:[{k:'name',label:L('اسم المكان','Place name'),req:1},{k:'uname',label:L('اسمك','Your name'),req:1},{k:'cur',label:L('العملة','Currency'),type:'select',options:curOpts()},{k:'rental',label:L('مكان مؤجَّر للغير (لمتابعة الإيجارات)','Rented out to others (track rent)'),type:'check'}],
    data:{uname:me()?.name||'',cur:H()?.curCode||'OMR'},onSave:v=>{ui.newCur=v.cur;createHome(v.name,v.uname,'empty',false).then(()=>{if(v.rental&&H())upd('homes',H().id,{rental:true},'')})}})}
A.newHome=()=>newPlaceForm(false);
A.obNew=()=>newPlaceForm(true);
A.obJoin=code=>openForm({title:L('الانضمام بدعوة','Join with an invite'),top:`<p class="note">${L('اطلب من المدير رمز الدعوة أو رابطها. بعد إرسال الطلب يختار المدير دورك.','Ask the manager for the invite code or link. After you send the request the manager picks your role.')}</p>`,
  fields:[{k:'code',label:L('رمز الدعوة','Invite code'),req:1},{k:'name',label:L('اسمك','Your name'),req:1},{k:'phone',label:L('رقم الجوال (اختياري)','Mobile (optional)')}],data:{code:code||ui.joinCode||''},
  onSave:v=>{const c=String(v.code).trim().replace(/^.*join-/,'');if(!/^[a-z0-9]{6,40}$/.test(c)){toast(L('رمز الدعوة غير صحيح','Invalid invite code'));return false}
    const m={id:rid(),name:v.name,phone:v.phone,uid:UID,email:FUSER?.email||'',pending:true,roleId:'viewer',homeId:c,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};MYM.push(m);
    if(MODE==='cloud')cloudSet('members',m).then(()=>toast(L('أُرسل طلب الانضمام','Request sent'))).catch(()=>toast(L('تعذر إرسال الطلب: تأكد من الرمز','Could not send: check the code')));draw()}});
A.cancelJoin=id=>{const m=MYM.find(x=>x.id===id);if(!m)return;MYM=MYM.filter(x=>x.id!==id);if(MODE==='cloud')FB.deleteDoc(FB.doc(FS,'members',id)).catch(()=>{});draw()};
welcome=function(join){if(join)return `<div class="welcome card"><h1>${L('حسابك غير مرتبط بهذا المكان','Your account is not linked to this place')}</h1><p>${L('اطلب من المدير قبول طلبك أو ربط حسابك.','Ask the manager to approve or link your account.')}</p></div>`;
  const pend=MYM.filter(x=>x.pending&&!x.archived);const jm=location.hash.match(/^#join-([a-z0-9]{6,40})/);if(jm&&UID!==null&&ui._joinOpened!==jm[1]&&!pend.length){ui._joinOpened=jm[1];ui.joinCode=jm[1];setTimeout(()=>A.obJoin(jm[1]),80)}
  return `<div class="welcome ob"><div class="hero"><img src="icons/icon-192.png" alt="" class="logo"><h1>${L('أهلاً بك في بيتي','Welcome to Bayti')}</h1><p>${L('كيف تريد أن تبدأ؟','How would you like to start?')}</p></div>
  ${pend.length?`<div class="card banner-ok"><b>⏳ ${L('طلب انضمامك بانتظار موافقة المدير','Your join request is waiting for the manager')}</b><p class="note">${L('سيظهر المكان هنا تلقائياً بعد الموافقة.','The place appears here automatically once approved.')}</p>${pend.map(p=>btn(L('إلغاء الطلب','Cancel request'),'cancelJoin',p.id,'ghost sm')).join('')}</div>`:''}
  <div class="obgrid"><button class="card obc" data-a="obNew"><span>🏠</span><b>${L('أنا المدير','I am the manager')}</b><small>${L('أنشئ مكاناً جديداً، ابنِ مخططه، وادعُ العائلة والعاملين.','Create a place, build its plan and invite family and staff.')}</small></button>
  <button class="card obc" data-a="obJoin"><span>✉️</span><b>${L('عندي دعوة','I have an invite')}</b><small>${L('انضم لمكان موجود برمز أو رابط من المدير.','Join an existing place with a code or link from the manager.')}</small></button></div>
  ${MODE==='local'?`<p class="note" style="text-align:center">${L('وضع تجريبي: البيانات على هذا الجهاز فقط.','Demo mode: data stays on this device.')}</p>`:''}</div>`};
/* invite deep link: #join-CODE */
V.join=code=>{ui.joinCode=code;if(H()&&me()){toast(L('أنت مسجل في مكان بالفعل؛ يمكنك الانضمام لمكان آخر','You already have a place; joining another one'))}setTimeout(()=>A.obJoin(code),50);return H()&&me()?V.home():welcome(false)};
const inviteLink=()=>{const base=(window.UPDATE_URL||'').replace(/version\.json.*$/,'')||location.origin+location.pathname;return base+'#join-'+H().id};
A.invite=()=>modal(L('دعوة شخص','Invite someone'),`<div class="fm"><p>${L('أرسل الرابط أو الرمز للشخص. ينشئ حسابه الموثّق، ثم يطلب الانضمام، وتختار أنت دوره: مشرف، فرد، أو عامل.','Send the link or code. They create a verified account, request to join, and you choose their role: supervisor, member or worker.')}</p>
  <div class="card" style="direction:ltr;text-align:center;font-size:20px;font-weight:700;user-select:all">${esc(H().id)}</div>
  <div class="btns">${btn(L('نسخ الرمز','Copy code'),'copyCode',H().id,'ghost')}${btn(L('نسخ الرابط','Copy link'),'copyLink','','ghost')}<a class="btn" href="https://wa.me/?text=${encodeURIComponent(L('انضم إلى «','Join “')+H().name+L('» في تطبيق بيتي: ','” on Bayti: ')+inviteLink())}" target="_blank" rel="noopener">${L('إرسال واتساب','Send on WhatsApp')}</a></div>
  <p class="note">${L('العامل المؤقت (لمرة واحدة) لا يحتاج حساباً: سجّله من «الناس ← العمال».','A one-time worker needs no account: add them from People → Workers.')}</p></div>`);
A.copyLink=async()=>{try{await navigator.clipboard.writeText(inviteLink());toast(L('تم نسخ الرابط','Link copied'))}catch(_){toast(inviteLink())}};

/* ---------- 3. plan setup: manual or photo ---------- */
V.setup=()=>{const h=H();if(!h)return welcome(false);if(!can('sec_add'))return empty(L('إعداد المخطط للمدير','Plan setup is for the manager'));
  const tops=inH('sections').filter(s=>!s.parent).sort((a,b)=>(a.order||0)-(b.order||0));
  const tree=tops.map(t=>{const kids=inH('sections').filter(s=>s.parent===t.id).sort((a,b)=>(a.order||0)-(b.order||0));return `<div class="card st"><div class="hd" style="margin:0"><h2>${esc(t.name)}</h2><span style="flex:1"></span>${btn('✎','editSec',t.id,'ghost sm')}${btn(L('＋ غرف','＋ Rooms'),'setupRooms',t.id,'ghost sm')}</div>
    <div class="chips">${kids.map(k=>`<button class="chipb" data-a="editSec" data-id="${esc(k.id)}">${esc(k.name)}${k.dims?` <small dir="ltr">${esc(k.dims)}</small>`:''}</button>`).join('')||`<span class="note">${L('لا غرف بعد','No rooms yet')}</span>`}</div></div>`}).join('');
  return `<div class="hd"><h1>${L('مخطط المكان','Place plan')}</h1></div>
  <p class="note">${L('اختر الطريقة. تقدر تعدّل أي شيء لاحقاً من هنا أو من المجسم.','Pick a method. You can change anything later here or from the 3D model.')}</p>
  <div class="obgrid"><button class="card obc" data-a="setupManual"><span>✍️</span><b>${L('أبنيه يدوياً','Build it manually')}</b><small>${L('أضف الأقسام الرئيسية (طوابق، حوش، ملحق) ثم الغرف داخل كل قسم.','Add main sections (floors, yard, annex) then rooms in each.')}</small></button>
  <button class="card obc" data-a="planImport"><span>📷</span><b>${L('أصوّر المخطط','Photograph the plan')}</b><small>${L('صوّر المخطط الهندسي، والذكاء الاصطناعي يقرأ الغرف وأبعادها، وأنت تراجع وتؤكد.','Snap the floor plan; AI reads rooms and sizes, you review and confirm.')}</small></button></div>
  ${tops.length?sec(L('الأقسام الحالية','Current sections'),tops.length,tree+`<div class="btns" style="margin-top:10px"><a class="btn" href="#home">${L('✓ تم — اعرض المجسم','✓ Done — show 3D')}</a><a class="btn ghost" href="#sections">${L('الشجرة الكاملة','Full tree')}</a></div>`):`<div class="btns"><a class="btn ghost sm" href="#home">${L('لاحقاً','Later')}</a></div>`}`};
const parseRooms=t=>String(t||'').split(/[،,\n]+/).map(x=>x.trim()).filter(Boolean).map(x=>{const m=toLat(x).match(/(\d+(?:\.\d+)?)\s*[x×*X]\s*(\d+(?:\.\d+)?)/);return{name:x.replace(/[\d٠-٩.]+\s*[x×*X]\s*[\d٠-٩.]+/,'').trim()||x,dims:m?m[1]+'x'+m[2]:''}});
A.setupManual=()=>openForm({title:L('قسم رئيسي جديد','New main section'),top:`<p class="note">${L('مثال: «الطابق الأرضي» والغرف: مجلس 6x5، صالة، مطبخ 4x3، حمام. الأبعاد اختيارية بالمتر.','Example: “Ground floor”, rooms: Majlis 6x5, Living, Kitchen 4x3, Bath. Sizes in metres are optional.')}</p>`,
  fields:[{k:'name',label:L('اسم القسم الرئيسي','Main section name'),req:1},{k:'out',label:L('مساحة خارجية (حوش، حديقة، مواقف)','Outdoor area (yard, garden, parking)'),type:'check'},{k:'rooms',label:L('الغرف داخله (افصل بينها بفاصلة)','Rooms inside (comma separated)'),type:'textarea'}],data:{},
  onSave:v=>{const n=inH('sections').filter(s=>!s.parent).length;const t=save('sections',{name:v.name,parent:'',order:n,outdoor:!!v.out},L('إضافة قسم','Add section'));parseRooms(v.rooms).forEach((r,i)=>save('sections',{name:r.name,dims:r.dims,parent:t.id,order:i},'',true));setTimeout(()=>A.setupMore(),300)}});
A.setupMore=()=>modal(L('تم الحفظ','Saved'),`<p>${L('أضفت القسم. تريد إضافة قسم رئيسي آخر؟','Section added. Add another main section?')}</p><div class="btns">${btn(L('＋ قسم آخر','＋ Another'),'setupManual')}<a class="btn ghost" href="#home" data-a="close">${L('اعرض المجسم','Show 3D')}</a></div>`);
A.setupRooms=pid=>openForm({title:L('غرف جديدة في ','New rooms in ')+(byId('sections',pid)?.name||''),fields:[{k:'rooms',label:L('الغرف (افصل بفاصلة، والأبعاد اختيارية مثل 4x3)','Rooms (comma separated, optional size like 4x3)'),type:'textarea',req:1}],data:{},
  onSave:v=>{const n=inH('sections').filter(s=>s.parent===pid).length;parseRooms(v.rooms).forEach((r,i)=>save('sections',{name:r.name,dims:r.dims,parent:pid,order:n+i},'',true));toast(L('تمت الإضافة','Added'))}});
HOOKS.push(view=>{if(view!=='home'||!can('sec_add'))return;const qa=$('#main .btns.qa');if(qa&&!qa.querySelector('[href="#setup"]'))qa.insertAdjacentHTML('afterbegin',`<a class="btn ghost sm" href="#setup">🧭 ${L('إعداد المخطط','Plan setup')}</a>`)});
if(typeof PARENT!=='undefined')Object.assign(PARENT,{setup:'home',join:'home'});

/* ---------- 4. roles: what each account sees ---------- */
function tabOk(k){const m=me();if(!m)return true;if(m.roleId==='owner')return true;
  if(k==='money')return can('money_view')||can('inv_view')||can('exp_approve');
  if(k==='people')return can('people_view')||can('admin')||can('tech_add');return true}
const MONEYV=['money','budget','lease','invoices','bank','reports'],PEOPLEV=['people','techs','tech','docs','doc'];
for(const k of [...MONEYV,...PEOPLEV]){const f=V[k];if(typeof f!=='function')continue;V[k]=(...a)=>{if(!tabOk(MONEYV.includes(k)?'money':'people'))return empty(L('هذا القسم غير متاح لحسابك. اطلب الصلاحية من المدير.','This section is not available for your account. Ask the manager.'));return f(...a)}}
{const _mem=V.member;V.member=id=>{if(!tabOk('people')&&id!==me()?.id)return empty(L('غير متاح لحسابك','Not available for your account'));return _mem(id)+salaryBlock(id)}}
{const _w=V.works;V.works=(...a)=>{if(isWorker()&&ui.wf==null)ui.wf='me';return _w(...a)}}
/* migrate older homes to the new roles once (manager only) */
function migrateHome(){const h=H(),m=me();if(!h||!m||m.roleId!=='owner'||MODE==='cloud'&&!LOADED)return;const ids=(h.roles||[]).map(r=>r.id);
  if(!ids.includes('worker')){const keep=(h.roles||[]).filter(r=>!['owner','super','family','staff','tech','viewer'].includes(r.id));upd('homes',h.id,{roles:[...JSON.parse(JSON.stringify(ROLES0)),...keep]},'تحديث الأدوار');
    inH('members').filter(x=>ROLE_ALIAS[x.roleId]).forEach(x=>upd('members',x.id,{roleId:ROLE_ALIAS[x.roleId]},'تحديث الدور'))}
  else if(MODE==='cloud'&&!(h.owners||[]).length)syncUids(h.id)}
HOOKS.push(()=>{try{migrateHome()}catch(_){}});

/* ---------- 5. workers: monthly salary & one-time workers ---------- */
const salRecs=id=>recs('salary').filter(r=>r.who===id).sort((a,b)=>(b.month||'').localeCompare(a.month||''));
const advOpen=id=>recs('advance').filter(r=>r.who===id&&!r.settled);
function salaryBlock(id){const m=byId('members',id);if(!m||!(m.salary>0))return '';const self=id===me()?.id;if(!can('salary')&&!self)return '';
  const mo=todayS().slice(0,7),paid=salRecs(id).find(r=>r.month===mo),adv=advOpen(id).reduce((s,r)=>s+(+r.amount||0),0);const day=Math.min(28,+m.payDay||1);
  return sec(L('الراتب','Salary'),null,`<div class="card"><dl class="kv"><dt>${L('الراتب الشهري','Monthly salary')}</dt><dd><b>${esc(money(m.salary))}</b></dd><dt>${L('يوم الصرف','Pay day')}</dt><dd>${N(day)} ${L('من كل شهر','of each month')}</dd>
    <dt>${L('هذا الشهر','This month')}</dt><dd>${paid?chip(L('صُرف','Paid')+' · '+fd(paid.date),'g'):chip(L('لم يُصرف','Unpaid'),todayS().slice(8)>=String(day).padStart(2,'0')?'r':'y')}</dd>${adv?`<dt>${L('سلف لم تُخصم','Open advances')}</dt><dd>${esc(money(adv))}</dd>`:''}${m.salStart?`<dt>${L('بداية العمل','Started')}</dt><dd>${esc(fd(m.salStart))}</dd>`:''}</dl>
    ${can('salary')?`<div class="btns" style="margin-top:10px">${paid?'':btn(L('صرف راتب الشهر','Pay this month'),'paySal',id,'sm')}${btn(L('سلفة','Advance'),'advSal',id,'ghost sm')}</div>`:''}</div>
    <div class="list" style="margin-top:8px">${salRecs(id).slice(0,12).map(r=>`<div class="row"><div class="t"><b>${esc(r.month)}</b><small>${esc(fd(r.date))}${r.adv?' · '+L('خُصمت سلفة','advance deducted')+' '+esc(money(r.adv)):''}</small></div><div class="e"><b>${esc(money(r.amount))}</b></div></div>`).join('')}${advOpen(id).map(r=>`<div class="row"><div class="t"><b>${L('سلفة','Advance')}</b><small>${esc(fd(r.date))}${r.note?' · '+esc(r.note):''}</small></div><div class="e">${chip(money(r.amount),'y')}</div></div>`).join('')}</div>`)}
A.paySal=id=>{const m=byId('members',id);const adv=advOpen(id),a=adv.reduce((s,r)=>s+(+r.amount||0),0);const mo=todayS().slice(0,7);
  openForm({title:L('صرف راتب ','Pay salary: ')+m.name,top:a?`<p class="note">${L('ستُخصم السلف المفتوحة','Open advances will be deducted')}: ${esc(money(a))}</p>`:'',fields:[{k:'month',label:L('الشهر','Month'),type:'month',req:1,half:1},{k:'amount',label:L('المبلغ المدفوع','Amount paid'),type:'money',req:1,half:1},{k:'method',label:L('طريقة الدفع','Method'),type:'select',options:Object.entries(PAYM)}],
    data:{month:mo,amount:Math.max(0,(+m.salary||0)-a),method:'cash'},onSave:v=>{if(salRecs(id).some(r=>r.month===v.month)){toast(L('هذا الشهر مصروف مسبقاً','Already paid for this month'));return false}
      const e=save('expenses',{title:L('راتب ','Salary ')+m.name+' '+v.month,amount:v.amount,date:todayS(),cat:'salary',payer:me()?.id,method:v.method,status:'approved',memberId:id},L('صرف راتب','Salary paid'));
      save('records',{kind:'salary',who:id,month:v.month,amount:v.amount,adv:a,date:todayS(),expId:e.id},'',true);adv.forEach(r=>upd('records',r.id,{settled:true,settledIn:v.month},''));
      notify([id],L('صُرف راتب ','Salary paid: ')+v.month+' — '+money(v.amount),'member-'+id,'task')}})};
A.advSal=id=>{const m=byId('members',id);openForm({title:L('سلفة لـ ','Advance for ')+m.name,fields:[{k:'amount',label:L('المبلغ','Amount'),type:'money',req:1},{k:'note',label:L('ملاحظة','Note')}],data:{},
  onSave:v=>{const e=save('expenses',{title:L('سلفة ','Advance ')+m.name,amount:v.amount,date:todayS(),cat:'salary',payer:me()?.id,method:'cash',status:'approved',memberId:id},L('سلفة','Advance'));save('records',{kind:'advance',who:id,amount:v.amount,note:v.note,date:todayS(),expId:e.id},'',true)}})};
/* one-time workers live with technicians (no account needed) */
const RET={yes:L('سيعود','Will return'),no:L('لن يعود','Won’t return'),'?':L('غير معروف','Unknown')};
A.oneOff=()=>openForm({title:L('عامل لمرة واحدة','One-time worker'),top:`<p class="note">${L('لا يحتاج حساباً. سجّل العمل والمبلغ، وحدد إن كان سيعود. إذا تكرر يمكنك دعوته كعامل دائم.','No account needed. Log the job and fee and whether they will return. If they come back often you can invite them as a permanent worker.')}</p>`,
  fields:[{k:'name',label:L('الاسم','Name'),req:1,half:1},{k:'phone',label:L('الجوال (اختياري)','Mobile (optional)'),half:1},{k:'job',label:L('العمل','Job'),req:1},{k:'fee',label:L('المبلغ','Fee'),type:'money',half:1},{k:'date',label:L('التاريخ','Date'),type:'date',half:1},{k:'returns',label:L('هل سيعود؟','Will they return?'),type:'select',options:Object.entries(RET)},{k:'rating',label:L('التقييم','Rating'),type:'stars'}],
  data:{date:todayS(),returns:'?'},onSave:v=>{const t=save('techs',{name:v.name,phone:v.phone,spec:v.job,type:'oneoff',returns:v.returns,rating:v.rating,jobs:[{date:v.date,job:v.job,fee:v.fee}]},L('عامل مؤقت','One-time worker'));
    if(v.fee)save('expenses',{title:v.job+' — '+v.name,amount:v.fee,date:v.date,cat:'service',payer:me()?.id,method:'cash',status:'approved',tech:t.id},'',true)}});
A.oneOffAgain=id=>{const t=byId('techs',id);openForm({title:L('عمل جديد لـ ','New job for ')+t.name,fields:[{k:'job',label:L('العمل','Job'),req:1},{k:'fee',label:L('المبلغ','Fee'),type:'money',half:1},{k:'date',label:L('التاريخ','Date'),type:'date',half:1},{k:'returns',label:L('هل سيعود؟','Will they return?'),type:'select',options:Object.entries(RET)}],data:{date:todayS(),returns:t.returns||'?'},
  onSave:v=>{upd('techs',id,{jobs:[...(t.jobs||[]),{date:v.date,job:v.job,fee:v.fee}],returns:v.returns},L('عمل جديد','New job'));if(v.fee)save('expenses',{title:v.job+' — '+t.name,amount:v.fee,date:v.date,cat:'service',payer:me()?.id,method:'cash',status:'approved',tech:id},'',true)}})};
HOOKS.push((view,id)=>{const main=$('#main');if(!main)return;
  if(view==='people'&&ui.pt==='tech'&&(can('tech_add')||can('admin'))&&!main.querySelector('[data-a=oneOff]')){const t=main.querySelector('.tabs');if(t)t.insertAdjacentHTML('afterend',`<div class="btns" style="margin:8px 0">${btn('＋ '+L('عامل لمرة واحدة','One-time worker'),'oneOff','','sm')}</div>`)}
  if(view==='tech'){const t=byId('techs',id);if(t&&t.type==='oneoff'&&!main.querySelector('.oneoffbox'))main.insertAdjacentHTML('beforeend',`<div class="card oneoffbox" style="margin-top:12px"><h2>${L('عامل مؤقت','One-time worker')} · ${chip(RET[t.returns||'?'],t.returns==='yes'?'g':t.returns==='no'?'r':'')}</h2>
    <div class="list">${(t.jobs||[]).slice().reverse().map(j=>`<div class="row"><div class="t"><b>${esc(j.job)}</b><small>${esc(fd(j.date))}</small></div><div class="e">${j.fee?esc(money(j.fee)):''}</div></div>`).join('')}</div>
    <div class="btns" style="margin-top:8px">${btn(L('＋ عمل جديد','＋ New job'),'oneOffAgain',t.id,'sm')}${can('admin')?btn(L('دعوته كعامل دائم','Invite as permanent worker'),'invite','','ghost sm'):''}</div></div>`)}});
{const _al=alerts;alerts=function(){const out=_al();try{if(can('salary')){const td=todayS(),mo=td.slice(0,7);for(const m of inH('members'))if(m.salary>0&&m.active!==false&&!m.pending){const day=String(Math.min(28,+m.payDay||1)).padStart(2,'0');if(td.slice(8)>=day&&!salRecs(m.id).some(r=>r.month===mo))out.push({c:'y',t:L('راتب مستحق: ','Salary due: ')+m.name,h:'member-'+m.id})}}}catch(_){}return out}}

/* ---------- 6. manager: permanent delete ---------- */
const DELV={sec:'sections',item:'items',issue:'issues',task:'tasks',plant:'plants',tech:'techs',doc:'records',budget:'records',lease:'records',member:'members'};
function hardDelete(col,id){const o=byId(col,id);if(!o)return;S[col]=S[col].filter(x=>x.id!==id);if(MODE==='cloud')FB.deleteDoc(FB.doc(FS,col,id)).catch(e=>toast(String(e&&e.code||'').includes('permission')?L('الحذف للمدير فقط','Only the manager can delete'):L('تعذر الحذف','Could not delete')));else saveLocal();
  save('audit',{id:rid(),homeId:o.homeId,at:new Date().toISOString(),by:me()?.id||null,col,ref:id,name:o.name||o.title||o.kind||'',action:L('حذف نهائي','Deleted permanently'),ch:[]})}
A.hardDel=k=>{if(!(isOwner()||can('del')))return;const [col,id]=k.split(':');const o=byId(col,id);if(!o)return;let extra='',ids=[[col,id]];
  if(col==='sections'){const set=desc(id);const its=inH('items').filter(i=>set.has(i.secId));ids=[...[...set].map(s=>['sections',s]),...its.map(i=>['items',i.id])];extra=L(`سيُحذف معه ${N(set.size-1)} قسم فرعي و${N(its.length)} جهاز.`,`This also deletes ${N(set.size-1)} sub-sections and ${N(its.length)} devices.`)}
  if(col==='members'&&o.id===me()?.id){toast(L('لا يمكنك حذف نفسك','You cannot delete yourself'));return}
  ui._del=ids;modal(L('حذف نهائي','Delete permanently'),`<div class="fm"><p><b>${esc(o.name||o.title||'')}</b></p><p>${L('لا يمكن التراجع عن هذا الحذف. إذا تريد إخفاءه فقط استخدم الأرشفة.','This cannot be undone. Use archive if you only want to hide it.')} ${extra}</p><div class="btns">${btn(L('احذف نهائياً','Delete permanently'),'hardDelGo','','warn')}${btn(L('إلغاء','Cancel'),'close','','ghost')}</div></div>`)};
A.hardDelGo=()=>{const ids=ui._del||[];closeModal();ids.forEach(([c,i])=>hardDelete(c,i));toast(L('تم الحذف','Deleted'));const [v]=(location.hash.slice(1)||'home').split('-');if(DELV[v])A.back();else draw()};
HOOKS.push((view,id)=>{if(!(isOwner()||can('del'))||!DELV[view]||!id)return;const o=byId(DELV[view],id);if(!o)return;const main=$('#main');if(!main||main.querySelector('.dz'))return;
  main.insertAdjacentHTML('beforeend',`<div class="dz">${btn('🗑 '+L('حذف نهائي','Delete permanently'),'hardDel',DELV[view]+':'+id,'ghost sm danger')}</div>`)});
HOOKS.push(view=>{if(view!=='archive'||!(isOwner()||can('del')))return;$$('#main [data-a=unarch]').forEach(b=>{if(b.nextElementSibling?.dataset?.a==='hardDel')return;b.insertAdjacentHTML('afterend',btn('🗑','hardDel',b.dataset.id,'sm ghost danger'))})});
/* delete a whole place */
A.delPlace=()=>{const h=H();if(!isOwner())return;openForm({title:L('حذف المكان نهائياً','Delete place permanently'),top:`<p>${L('سيُحذف كل شيء في «','Everything in “')}<b>${esc(h.name)}</b>${L('»: الأقسام والأجهزة والبلاغات والمهام والمصروفات والوثائق والأفراد. لا يمكن التراجع.','”: sections, devices, issues, tasks, expenses, documents and people. This cannot be undone.')}</p>`,
  fields:[{k:'conf',label:L('اكتب اسم المكان للتأكيد','Type the place name to confirm'),req:1}],data:{},onSave:v=>{if(v.conf.trim()!==h.name.trim()){toast(L('الاسم غير مطابق','Name does not match'));return false}delPlaceGo(h.id)}})};
async function delPlaceGo(hid){toast(L('جاري الحذف…','Deleting…'));
  if(MODE==='cloud'){for(const c of COLS){if(c==='homes'||c==='members')continue;try{const snap=await FB.getDocs(FB.query(FB.collection(FS,c),FB.where('homeId','==',hid)));await Promise.all(snap.docs.map(d=>FB.deleteDoc(d.ref)))}catch(_){}}
    try{const snap=await FB.getDocs(FB.query(FB.collection(FS,'members'),FB.where('homeId','==',hid)));await Promise.all(snap.docs.filter(d=>d.data().uid!==UID).map(d=>FB.deleteDoc(d.ref)))}catch(_){}
    try{await FB.deleteDoc(FB.doc(FS,'homes',hid))}catch(e){toast(L('تعذر حذف المكان','Could not delete the place'));return}
    try{const snap=await FB.getDocs(FB.query(FB.collection(FS,'members'),FB.where('uid','==',UID)));await Promise.all(snap.docs.filter(d=>d.data().homeId===hid).map(d=>FB.deleteDoc(d.ref)))}catch(_){}}
  COLS.forEach(c=>{S[c]=S[c].filter(x=>(c==='homes'?x.id:x.homeId)!==hid)});if(MODE!=='cloud')saveLocal();delete P.me[hid];P.home=S.homes[0]?.id||null;saveP();toast(L('حُذف المكان','Place deleted'));location.hash='home';draw()}
HOOKS.push(view=>{if(view!=='settings')return;const main=$('#main');if(!main||main.querySelector('.placebox'))return;
  main.insertAdjacentHTML('beforeend',sec(L('المكان','Place'),null,`<div class="card placebox"><dl class="kv"><dt>${L('العملة','Currency')}</dt><dd>${esc(H().curCode||'OMR')} · ${esc(curS())}</dd><dt>${L('أماكنك','Your places')}</dt><dd>${N(myOwned().length)} / ${N(MAX_PLACES)}</dd></dl>
  <div class="btns" style="margin-top:10px">${isOwner()?btn(L('العملة','Currency'),'setCur','','ghost sm')+btn(L('إعادة تسمية','Rename'),'renamePlace','','ghost sm'):''}${btn(L('دعوة شخص','Invite someone'),'invite','','ghost sm')}${btn(L('🧪 اختبار الذكاء الاصطناعي','🧪 Test AI'),'aiTest','','ghost sm')}</div>
  ${isOwner()?`<div class="dz">${btn('🗑 '+L('حذف المكان نهائياً','Delete place permanently'),'delPlace','','ghost sm danger')}</div>`:''}</div>`))});
A.setCur=()=>openForm({title:L('العملة','Currency'),top:`<p class="note">${L('تغيير العملة لا يحوّل المبالغ المسجلة.','Changing currency does not convert recorded amounts.')}</p>`,fields:[{k:'cur',label:L('العملة','Currency'),type:'select',options:curOpts()}],data:{cur:H().curCode||'OMR'},onSave:v=>{const c=CURS.find(x=>x[0]===v.cur);if(c&&c[3]!==(+H().dec||3)&&inH('expenses').length){toast(L('لا يمكن تغيير عدد الخانات العشرية بعد تسجيل مصروفات','Cannot change decimals after expenses exist'));return false}upd('homes',H().id,{cur:c[1],curEn:c[2],curCode:c[0],dec:c[3]},L('تغيير العملة','Currency changed'))}});
A.renamePlace=()=>openForm({title:L('اسم المكان','Place name'),fields:[{k:'name',label:L('الاسم','Name'),req:1}],data:{name:H().name},onSave:v=>upd('homes',H().id,{name:v.name},L('إعادة تسمية','Rename'))});

/* ---------- 7. updates: download the new app code inside the app (no reinstall) ---------- */
if(NATIVE&&window.CAPX)for(const k of ['App','Browser'])if(CAPX[k]&&!CAP[k])try{CAP[k]=CAPX[k]}catch(_){}
const UPDR=()=>NATIVE?((window.CAPX&&CAPX.CapacitorUpdater)||window.Capacitor?.Plugins?.CapacitorUpdater||null):null;
try{const u=UPDR();if(u&&u.notifyAppReady)u.notifyAppReady()}catch(_){}
const OTA={busy:false,ready:null,err:''};
async function nativeLevel(){try{const i=await CAP.App.getInfo();return Math.floor((+i.build||0)/10000)}catch(_){return 0}}
checkUpdate=async function(force){const url=UPDURL();if(!url)return null;const last=+lsGet('bayt-updchk')||0;if(!force&&Date.now()-last<20*60e3&&UPD!==null)return UPD;lsSet('bayt-updchk',String(Date.now()));
  try{const [mine,remote]=await Promise.all([fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null),fetch(url+(url.includes('?')?'&':'?')+'t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null)]);
    const myB=+(mine&&mine.build)||0;UPD=remote&&+remote.build>myB?remote:false}catch(_){UPD=null}
  if(UPD&&NATIVE){const lvl=await nativeLevel();UPD.needApk=!UPDR()||!UPD.bundle||(+UPD.native||0)>lvl;if(!UPD.needApk)otaFetch(UPD)}
  draw();return UPD};
async function otaFetch(u){const R=UPDR();if(!R||OTA.busy||(OTA.ready&&OTA.ready.version===String(u.build)))return;OTA.busy=true;OTA.err='';draw();
  try{const b=await R.download({url:u.bundle+(u.bundle.includes('?')?'&':'?')+'b='+u.build,version:String(u.build)});OTA.ready=b;try{await R.next({id:b.id})}catch(_){}}catch(e){OTA.err=String(e&&e.message||e||'');u.needApk=false}
  OTA.busy=false;draw()}
A.updNow=async()=>{const u=UPD||await checkUpdate(true);
  if(NATIVE){if(!u){toast(L('لديك أحدث نسخة','You have the latest version'));return}
    if(OTA.ready){toast(L('جاري التحديث…','Updating…'));try{await UPDR().set({id:OTA.ready.id})}catch(e){toast(L('تعذر التحديث، أعد فتح التطبيق','Update failed, reopen the app'))}return}
    if(u.needApk||OTA.err){if(!u.apk){toast(L('لا يوجد ملف تحديث','No update file'));return}
      modal(L('تحديث التطبيق','Update the app'),`<div class="fm"><p>${OTA.err?`<small class="note" dir="ltr">OTA: ${esc(OTA.err.slice(0,160))}</small><br>`:''}${!UPDR()?'<small class="note">updater: missing</small><br>':''}${L('هذه النسخة تحتاج تنزيل التطبيق مرة واحدة. سيفتح المتصفح وينزّل الملف، ثم افتحه من الإشعارات واختر «تحديث». بياناتك تبقى كما هي.','This version needs a one-time app download. The browser opens and downloads it; open it from notifications and tap “Update”. Your data stays.')}</p><div class="btns">${btn(L('تنزيل التحديث','Download update'),'updApk')}</div></div>`);return}
    toast(L('جاري تنزيل التحديث…','Downloading update…'));otaFetch(u);return}
  toast(L('جاري التحديث…','Updating…'));try{const reg=await navigator.serviceWorker?.getRegistration();if(reg)await reg.update();const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}catch(_){}
  setTimeout(()=>location.reload(),600)};
A.updApk=()=>{const u=UPD;closeModal();if(u&&u.apk){if(CAP.Browser&&CAP.Browser.open)CAP.Browser.open({url:u.apk}).catch(()=>{location.href=u.apk});else location.href=u.apk}};
/* replace the v2 banner with one that shows the real state */
for(let i=HOOKS.length-1;i>=0;i--)if(String(HOOKS[i]).includes('updbar'))HOOKS.splice(i,1);
HOOKS.push(()=>{if(!UPD||!me())return;const m=$('#main');if(!m||m.querySelector('.updbar'))return;if(updHidden()&&!OTA.ready)return;
  const st=NATIVE&&!UPD.needApk?(OTA.ready?L('التحديث جاهز ✓','Update ready ✓'):OTA.busy?L('جاري تنزيل التحديث…','Downloading update…'):''):'';
  m.insertAdjacentHTML('afterbegin',`<div class="updbar"><b>⬆ ${L('نسخة جديدة','New version')}${UPD.version?' '+esc(UPD.version):''}${st?' · '+st:''}</b><span>${esc(UPD.notes||L('تحسينات وإضافات جديدة','Improvements and new features'))}</span><div class="btns">${OTA.busy?'':btn(OTA.ready?L('تطبيق الآن','Apply now'):L('تحديث الآن','Update now'),'updNow','','sm')}${btn(L('لاحقاً','Later'),'updLater','','sm ghost')}</div></div>`)});
/* install on computer / phone home screen */
let INSTP=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();INSTP=e;draw()});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
A.install=async()=>{if(INSTP){INSTP.prompt();try{await INSTP.userChoice}catch(_){}INSTP=null;draw();return}
  modal(L('تثبيت التطبيق','Install the app'),`<div class="fm"><p><b>${L('آيفون/آيباد (Safari):','iPhone/iPad (Safari):')}</b> ${L('زر المشاركة ⬆ ثم «إضافة إلى الشاشة الرئيسية».','Share ⬆ then “Add to Home Screen”.')}</p><p><b>${L('الكمبيوتر (Chrome أو Edge):','Computer (Chrome or Edge):')}</b> ${L('أيقونة التثبيت ⊕ في شريط العنوان، أو القائمة ⋮ ← «تثبيت بيتي».','The install icon ⊕ in the address bar, or menu ⋮ → “Install Bayti”.')}</p><p><b>${L('أندرويد:','Android:')}</b> ${L('نزّل ملف التطبيق من صفحة الإصدارات.','Download the app file from the releases page.')}</p></div>`)};
{const _d=drawerItems;drawerItems=function(){const d=_d();if(!NATIVE&&!standalone())d.push({sep:1},{i:'share',l:L('تثبيت التطبيق على هذا الجهاز','Install the app on this device'),a:'install'});if(isOwner()&&H())d.splice(d.findIndex(x=>x.href==='#settings')+1,0,{i:'cube',l:L('إعداد المخطط','Plan setup'),href:'#setup'});return d}}

/* ---------- 8. AI: clear test that shows the exact reason ---------- */
A.aiTest=async()=>{const key=GKEY();const prov=AIPROV();
  modal(L('اختبار الذكاء الاصطناعي','AI test'),`<div id="aitest" class="fm"><p>${L('جاري الاختبار…','Testing…')}</p></div>`);const out=[];const put=()=>{const el=$('#aitest');if(el)el.innerHTML=out.join('')};
  out.push(`<p>${L('المزوّد','Provider')}: <b>${prov==='claude'?'Claude':'Gemini'}</b> · ${L('المفتاح','Key')}: <b dir="ltr">${key?esc(key.slice(0,4)+'…'+key.slice(-4)):L('غير موجود','missing')}</b> (${key?(key.startsWith('AQ.')?L('النوع الجديد AQ','new AQ type'):key.startsWith('AIza')?L('النوع القديم AIza','classic AIza type'):L('شكل غير معتاد','unusual format')):'—'})</p>`);put();
  if(prov==='claude'){try{const t=await aiAsk('Reply with: OK',{max:20});out.push(`<p>✓ ${esc(t)}</p>`)}catch(e){out.push(`<p class="r">✗ ${esc(aiErr(e))}</p>`)}put();return}
  if(!key){out.push(`<p>${L('أضف المفتاح من الإعدادات ← الذكاء الاصطناعي','Add the key in Settings → AI')}</p>`);put();return}
  if(/\s/.test(key))out.push(`<p class="r">⚠ ${L('في المفتاح مسافة أو سطر زائد — احذفه وألصقه من جديد','The key contains a space or newline — paste it again')}</p>`);
  let list=[];try{const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200',{headers:{'x-goog-api-key':key.trim()}});const j=await r.json().catch(()=>({}));
    if(!r.ok){out.push(`<p class="r">✗ ${L('قائمة النماذج','Model list')}: HTTP ${r.status} — <span dir="ltr">${esc((j.error&&(j.error.status+': '+j.error.message))||'').slice(0,300)}</span></p>`)}
    else{list=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name.replace('models/',''));out.push(`<p>✓ ${L('المفتاح مقبول','Key accepted')} · ${N(list.length)} ${L('نموذج متاح','models available')}</p>`)}}catch(e){out.push(`<p class="r">✗ ${L('لا يوجد اتصال بخوادم Google','Cannot reach Google servers')} (${esc(String(e&&e.message||e))})</p>`)}
  put();try{lsSet('bayt-gmodels','')}catch(_){}
  const tryM=[...new Set(['gemini-flash-latest',...list.filter(n=>/flash/.test(n)&&!/image|live|tts|audio|embed|preview|exp/.test(n)).slice(0,3),'gemini-flash-lite-latest'])].slice(0,4);
  for(const m of tryM){try{const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':key.trim()},body:JSON.stringify({contents:[{role:'user',parts:[{text:'Reply with the single word OK'}]}],generationConfig:{maxOutputTokens:10}})});const j=await r.json().catch(()=>({}));
      out.push(r.ok?`<p>✓ <span dir="ltr">${esc(m)}</span> ${L('يعمل','works')}</p>`:`<p class="r">✗ <span dir="ltr">${esc(m)}</span> — HTTP ${r.status}: <span dir="ltr">${esc(String(j.error?.message||'').slice(0,220))}</span></p>`);if(r.ok)break}catch(e){out.push(`<p class="r">✗ ${esc(m)} — ${esc(String(e&&e.message||e))}</p>`)}put()}
  out.push(`<p class="note">${L('صوّر هذه النافذة وأرسلها إن ظهرت ✗ في كل الأسطر.','Screenshot this window if every line shows ✗.')}</p>`);put()};
HOOKS.push(view=>{if(view!=='ai')return;const m=$('#main');if(m&&!m.querySelector('[data-a=aiTest]')){const h=m.querySelector('.hd');if(h)h.insertAdjacentHTML('beforeend',btn('🧪 '+L('اختبار','Test'),'aiTest','','ghost sm'))}});

/* ---------- 9. 3D safety net: never leave an empty box ---------- */
{const _s=setup3d;setup3d=function(){try{_s()}catch(e){console.error(e);const f=$('.fig3');if(f)f.insertAdjacentHTML('beforeend',`<div class="note" style="position:absolute;inset:auto 10px 10px 10px">${L('تعذر رسم المجسم: ','Could not draw the model: ')}${esc(String(e&&e.message||e).slice(0,120))}</div>`)}}}
HOOKS.push(()=>document.body.classList.toggle('noapp',!me()));
if(NATIVE&&CAP.App&&CAP.App.addListener){try{CAP.App.addListener('resume',()=>checkUpdate(false))}catch(_){}}
