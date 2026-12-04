const HOOKS=[];
/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const big=e.target.closest('[data-big]');if(big&&!e.target.closest('.ph')){e.preventDefault();const r=big.dataset.big;if(!okRef(r))return;bigView(r);return}
  const mic=e.target.closest('[data-mic]');if(mic){const ta=$('#'+mic.dataset.mic);if(!DICT||!ta)return;if(micEl===ta){stopMic();return}stopMic();micEl=ta;mic.classList.add('on');mic.textContent='■ إيقاف';DICT.start().catch(err=>{stopMic();mic.textContent='🎙 تسجيل صوتي';toast(err?.code==='not_granted'?'لم يُسمح بالميكروفون':'تعذر التسجيل')});return}
  const st=e.target.closest('[data-star]');if(st){const box=st.parentElement;box.dataset.v=st.dataset.star;$$('button',box).forEach(b=>b.classList.toggle('on',+b.dataset.star<=+st.dataset.star));return}
  const pd=e.target.closest('[data-phdel]');if(pd){const box=pd.closest('.ph');const arr=JSON.parse(box.dataset.v||'[]');arr.splice(+pd.dataset.phdel,1);box.dataset.v=JSON.stringify(arr);box.querySelectorAll('.pi').forEach(x=>x.remove());box.insertAdjacentHTML('afterbegin',phInner(arr));return}
  if(e.target.matches('[data-ov]')){closeModal();return}
  const a=e.target.closest('[data-a]');if(!a)return;const f=A[a.dataset.a];if(!f)return;if(a.tagName==='BUTTON'||a.classList.contains('row'))e.preventDefault();f(a.dataset.id||'')});
document.addEventListener('input',e=>{if(e.target.dataset.q){ui.q=e.target.value;draw()}});
document.addEventListener('change',e=>{const k=e.target.dataset.flt;if(k){ui[k]=e.target.value;draw()}const p=e.target.dataset.pref;if(p){P[p]=e.target.value;saveP();draw()}if(e.target.dataset.asme){P.me[H().id]=e.target.value;saveP();draw()}if(e.target.id==='hs'){P.home=e.target.value;saveP();location.hash='today';draw()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('.big'))$('.big').remove();else closeModal()}});
document.addEventListener('submit',e=>{const f=e.target;
  if(f.dataset.comment){e.preventDefault();const id=f.dataset.comment;const ta=$('#cm_'+id);const t=ta.value.trim();if(!t)return;const i=byId('issues',id);upd('issues',id,{comments:[...(i.comments||[]),{at:new Date().toISOString(),by:me()?.id,text:t}]},'تعليق');ta.value='';notify([i.who,i.reportedBy,i.fixedBy],'تعليق على «'+i.title+'»: '+t.slice(0,80),'issue-'+id,'issue')}
  if(f.id==='askf'){e.preventDefault();const q=$('#askq').value;$('#askq').value='';ask(q)}
  if(f.id==='wf'){e.preventDefault();if(!$('#wn').value.trim()||!$('#wu').value.trim())return;createHome($('#wn').value.trim(),$('#wu').value.trim(),$('input[name=tpl]:checked').value,$('#wt').checked)}
  if(f.id==='joinf'){e.preventDefault();const code=$('#jc').value.trim();if(!/^[a-z0-9]{6,40}$/.test(code)){toast('رمز الدعوة غير صحيح');return}const m={id:rid(),name:$('#jn').value.trim(),phone:$('#jp').value.trim(),uid:UID,pending:true,roleId:'viewer',homeId:code,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};MYM.push(m);cloudSet('members',m).then(()=>toast('أُرسل طلب الانضمام')).catch(()=>toast('تعذر إرسال الطلب'));draw()}
  if(f.id==='lf'){e.preventDefault();authDo('in')}});
addEventListener('hashchange',()=>{ui.q='';closeModal();draw();scrollTo(0,0)});

/* ---------- render ---------- */
let rq=0;function draw(){if(DRAG){return}if(rq)return;rq=requestAnimationFrame(()=>{rq=0;render()})}
function render(){const main=$('#main');
  const keep={};$$('#main textarea[id],#main input[id]').forEach(x=>{if(x.value)keep[x.id]=x.value});const act=document.activeElement?.id;const sel=document.activeElement?.selectionStart;
  if(MODE==='local'){const h0=H();if(h0&&!me()){const m0=S.members.find(x=>x.homeId===h0.id&&!x.archived&&!x.pending);if(m0){P.me[h0.id]=m0.id;saveP()}}}
  const h=H();const route=(location.hash.slice(1)||'home');const [view,...rest]=route.split('-');const id=rest.join('-');
  applyLookAndLang();shellChrome(view);
  let html='';
  if(FBERR)html=`<div class="welcome card"><h1>تعذر تشغيل المزامنة</h1><p>${esc(FBERR)}</p></div>`;
  else if(CFG&&!AUTHED)html='<div class="empty">جاري التحميل…</div>';
  else if(CFG&&!FUSER)html=loginView();
  else if(CFG&&FUSER&&typeof verifiedU==='function'&&!verifiedU(FUSER))html=verifyView();
  else if(MODE==='cloud'&&!HLOADED)html='<div class="empty">جاري تحميل بيانات المنزل…</div>';
  else if(MODE==='cloud'&&!LOADED&&H())html=`<div class="empty">جاري تحميل بيانات المنزل…${STALE?'<br>تعذر الوصول إلى البيانات حتى الآن، سيستمر المحاولة.':''}</div>`;
  else if(!h)html=welcome(false);
  else if(!me()&&view!=='sos')html=MODE==='cloud'?welcome(true):welcome(false);
  else{const fn=V[view];html=fn?fn(id):V.home();}
  if(RO&&h)html='<div class="banner">أنت تشاهد التطبيق دون صلاحية تعديل. اطلب من صاحب التطبيق صلاحية «مساهم».</div>'+html;
  if(STALE&&LOADED)html='<div class="banner">قد لا تكون البيانات محدّثة: تعذر الاتصال حالياً.</div>'+html;
  main.innerHTML=html;
  try{const af=AFTER[view];if(af)af(id)}catch(err){console.error(err)}
  if(me())injectBack(view);
  for(const f of HOOKS){try{f(view,id)}catch(err){console.error(err)}}
  for(const k in keep){const el=document.getElementById(k);if(el&&!el.value)el.value=keep[k]}if(act){const el=document.getElementById(act);if(el&&main.contains(el)){el.focus();try{if(sel!=null)el.setSelectionRange(sel,sel)}catch(_){}}}
  const c=$('#chat');if(c)c.scrollIntoView({block:'end'});planLocal();initPush()}

/* ---------- platform: auth, sync, files, voice, reminders ---------- */
const AERR={'auth/invalid-credential':'البريد أو كلمة المرور غير صحيحة','auth/wrong-password':'كلمة المرور غير صحيحة','auth/user-not-found':'لا يوجد حساب بهذا البريد','auth/email-already-in-use':'هذا البريد مسجل مسبقاً، اختر «دخول»','auth/weak-password':'كلمة المرور قصيرة (٦ أحرف على الأقل)','auth/invalid-email':'البريد غير صحيح','auth/network-request-failed':'لا يوجد اتصال بالإنترنت','auth/too-many-requests':'محاولات كثيرة، انتظر قليلاً','auth/missing-password':'اكتب كلمة المرور','auth/operation-not-allowed':'فعّل تسجيل الدخول بالبريد في Firebase'};
async function authDo(k){const em=($('#le')?.value||'').trim(),pw=$('#lp')?.value||'';if(!em){toast('اكتب البريد الإلكتروني');return}
  try{if(k==='in')await FB.signInWithEmailAndPassword(AUTH,em,pw);else if(k==='up')await FB.createUserWithEmailAndPassword(AUTH,em,pw);else{await FB.sendPasswordResetEmail(AUTH,em);toast('أرسلنا رابط تغيير كلمة المرور إلى بريدك')}}catch(e){toast(AERR[e&&e.code]||'تعذر الدخول ('+(e&&e.code||'')+')')}}
A.signUp=()=>authDo('up');A.resetPw=()=>authDo('reset');
A.signOut=async()=>{try{await FB.signOut(AUTH)}catch(_){}location.hash='today';location.reload()};
A.copyCode=async c=>{try{await navigator.clipboard.writeText(c);toast('تم نسخ الرمز')}catch(_){toast('حدّد الرمز وانسخه يدوياً')}};
function mergeC(c){if(c==='homes')return;let arr=Object.values(HS[c]||{}).flat();if(c==='members'){const ids=new Set(arr.map(x=>x.id));arr=arr.concat(MYM.filter(x=>!ids.has(x.id)))}S[c]=arr}
function checkLoaded(){if(!LOADED&&HLOADED&&Object.values(PEND).every(x=>!x.size))LOADED=true}
function subHome(hid){SUBS[hid]=[];PEND[hid]=new Set(COLS.filter(c=>c!=='homes'));
  for(const c of COLS){if(c==='homes')continue;
    const plain=()=>FB.query(FB.collection(FS,c),FB.where('homeId','==',hid));const lim=c==='audit'||c==='notifs';
    const listen=(q,retry)=>FB.onSnapshot(q,snap=>{(HS[c]=HS[c]||{})[hid]=snap.docs.map(d=>({...d.data(),id:d.id}));PEND[hid]&&PEND[hid].delete(c);mergeC(c);if(c==='notifs')pingNew();checkLoaded();draw()},
      err=>{if(retry&&SUBS[hid]){SUBS[hid].push(listen(plain(),false));return}PEND[hid]&&PEND[hid].delete(c);checkLoaded();draw()});
    SUBS[hid].push(listen(lim?FB.query(FB.collection(FS,c),FB.where('homeId','==',hid),FB.orderBy(FB.documentId(),'desc'),FB.limit(400)):plain(),lim))}}
let homeUnsub=null,mymUnsub=null;
function cloudStart(){if(homeUnsub)homeUnsub();if(mymUnsub)mymUnsub();for(const k in SUBS){SUBS[k].forEach(u=>u());delete SUBS[k];delete PEND[k]}
  COLS.forEach(c=>{S[c]=[];HS[c]={}});LOADED=false;HLOADED=false;MYM=[];if(!UID){draw();return}
  homeUnsub=FB.onSnapshot(FB.query(FB.collection(FS,'homes'),FB.where('uids','array-contains',UID)),snap=>{S.homes=snap.docs.map(d=>({...d.data(),id:d.id}));HLOADED=true;const ids=new Set(S.homes.map(h=>h.id));
      for(const k of Object.keys(SUBS))if(!ids.has(k)){SUBS[k].forEach(u=>u());delete SUBS[k];delete PEND[k];COLS.forEach(c=>{if(HS[c])delete HS[c][k];mergeC(c)})}
      for(const k of ids)if(!SUBS[k])subHome(k);checkLoaded();draw()},
    err=>{HLOADED=true;FBERR='تعذر قراءة البيانات ('+(err&&err.code||'')+'). تأكد من إنشاء قاعدة Firestore ونشر قواعد الأمان من ملف firestore.rules.';draw()});
  mymUnsub=FB.onSnapshot(FB.query(FB.collection(FS,'members'),FB.where('uid','==',UID)),snap=>{MYM=snap.docs.map(d=>({...d.data(),id:d.id}));mergeC('members');draw()},()=>{})}

/* files: download on web, share sheet on Android */
DL={async save({filename,data}){
  if(NATIVE&&CAP.Filesystem&&CAP.Share){const b64=btoa(unescape(encodeURIComponent(data)));const r=await CAP.Filesystem.writeFile({path:filename,data:b64,directory:'CACHE'});await CAP.Share.share({title:filename,files:[r.uri]});return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:filename.endsWith('.json')?'application/json':'text/csv;charset=utf-8'}));a.download=filename;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}};

/* voice: Web Speech where the browser has it */
DICT=(()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return null;let rec=null;const fin=[],stt=[];
  return{onFinal(f){fin.push(f)},onState(f){stt.push(f)},stop(){try{rec&&rec.stop()}catch(_){}return Promise.resolve()},
    start(){return new Promise((res,rej)=>{try{rec=new SR();rec.lang='ar-SA';rec.continuous=true;rec.interimResults=false;
      rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)fin.forEach(f=>f({text:e.results[i][0].transcript}))};
      rec.onerror=e=>{stt.forEach(f=>f({state:'idle'}));if(e.error==='not-allowed'||e.error==='service-not-allowed')rej({code:'not_granted'})};
      rec.onend=()=>stt.forEach(f=>f({state:'idle'}));rec.onstart=()=>{stt.forEach(f=>f({state:'listening'}));res()};rec.start()}catch(err){rej(err)}})}}})();
if(DICT){DICT.onFinal(({text})=>{if(micEl&&text){micEl.value+=(micEl.value&&!/\s$/.test(micEl.value)?' ':'')+text}});DICT.onState(({state})=>{if(state!=='listening'){$$('.mic.on').forEach(b=>{b.classList.remove('on');b.textContent='🎙 تسجيل صوتي'});micEl=null}})}

/* reminders on Android: scheduled local notifications for my tasks */
const LN=CAP.LocalNotifications||null;let lnT=0,lnSig='',lnOK=null;
async function lnPerm(){if(lnOK!==null)return lnOK;try{let p=await LN.checkPermissions();if(p.display!=='granted')p=await LN.requestPermissions();lnOK=p.display==='granted'}catch(_){lnOK=false}return lnOK}
function planLocal(){if(!LN)return;clearTimeout(lnT);lnT=setTimeout(async()=>{const m=me(),h=H();if(!m||!h)return;const td=todayS(),now=new Date(),list=[];
  inH('tasks').filter(t=>t.who===m.id&&!t.paused&&t.due>=td&&t.due<=addDays(td,30)).forEach(t=>{const [hh,mm]=String(t.time||'08:00').split(':').map(Number);const at=toD(t.due);at.setHours(isNaN(hh)?8:hh,isNaN(mm)?0:mm,0,0);if(at>now)list.push({title:'حان موعد: '+t.name,body:h.name+' · '+(KIND[t.kind]||''),at});
    const r=+t.remind||0;if(r>0){const pre=toD(addDays(t.due,-r));pre.setHours(9,0,0,0);if(pre>now)list.push({title:'تذكير: '+t.name,body:'موعدها '+rel(t.due)+' · '+h.name,at:pre})}});
  const over=inH('tasks').filter(t=>t.who===m.id&&!t.paused&&t.due<td).length;if(over){const at=new Date();at.setDate(at.getDate()+1);at.setHours(8,0,0,0);list.push({title:'لديك '+N(over)+' مهمة متأخرة',body:h.name,at})}
  list.sort((a,b)=>a.at-b.at);const L=list.slice(0,60);const sig=JSON.stringify(L.map(x=>[x.title,+x.at]));if(sig===lnSig)return;
  if(!(await lnPerm()))return;lnSig=sig;
  try{const p=await LN.getPending();const old=(p.notifications||[]).filter(n=>n.id<100000).map(n=>({id:n.id}));if(old.length)await LN.cancel({notifications:old});
    if(L.length)await LN.schedule({notifications:L.map((x,i)=>({id:i+1,title:x.title,body:x.body,schedule:{at:x.at,allowWhileIdle:true}}))})}catch(_){}},2500)}
let seen=null;function pingNew(){const m=me();if(!m)return;if(!seen){try{seen=new Set(JSON.parse(localStorage.getItem('bayt-seen')||'[]'))}catch(_){seen=new Set()}}
  const fresh=myNotifs().filter(n=>!seen.has(n.id)&&!(n.readBy||[]).includes(m.id)&&Date.now()-new Date(n.at)<15*60000);myNotifs().forEach(n=>seen.add(n.id));
  try{localStorage.setItem('bayt-seen',JSON.stringify([...seen].slice(-400)))}catch(_){}
  if(LN&&fresh.length)lnPerm().then(ok=>{if(ok)LN.schedule({notifications:fresh.slice(0,5).map((n,i)=>({id:100000+Math.floor(Math.random()*800000),title:H()?.name||'بيتي',body:n.text,schedule:{at:new Date(Date.now()+800+i*300)}}))}).catch(()=>{})})}

/* AI: Claude API with the family's own key */
const AIK=()=>{let k='';try{k=localStorage.getItem('bayt-aikey')||''}catch(_){}return k||H()?.aiKey||''};
const AIM=()=>{let m='';try{m=localStorage.getItem('bayt-aimodel')||''}catch(_){}return m||H()?.aiModel||'claude-sonnet-5-5'};
function aiErr(e){const c=e&&e.code;return c==='no_key'?'أضف مفتاح Claude من الإعدادات ← الذكاء الاصطناعي':c==='bad_key'?'مفتاح Claude غير صحيح':c==='rate_limited'?'الطلبات كثيرة، حاول بعد قليل':c==='credit'?'رصيد حساب Claude غير كافٍ':c==='net'?'تحقق من الاتصال بالإنترنت':(e&&e.message)||'تعذر الحصول على إجابة'}
const blobB64=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(b)});
async function claudeCall(messages,o){o=o||{};const key=AIK();if(!key)throw{code:'no_key'};if(H()?.ai===false)throw{message:'المزايا الذكية معطلة من إعدادات المنزل'};
  const msgs=messages.map(m=>({role:m.role,content:m.content}));
  if(o.images&&o.images.length){const last=msgs[msgs.length-1];const parts=[];for(const b of o.images)parts.push({type:'image',source:{type:'base64',media_type:b.type&&/^image\/(jpeg|png|webp|gif)$/.test(b.type)?b.type:'image/jpeg',data:await blobB64(b)}});parts.push({type:'text',text:String(last.content)});last.content=parts}
  let r;try{r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:AIM(),max_tokens:o.max||1600,messages:msgs,stream:!!o.onText})})}catch(_){throw{code:'net'}}
  if(!r.ok){let t='';try{t=(await r.json()).error?.message||''}catch(_){}throw{code:r.status===401?'bad_key':r.status===429?'rate_limited':/credit/i.test(t)?'credit':'http',message:t}}
  if(!o.onText){const j=await r.json();return{text:(j.content||[]).filter(c=>c.type==='text').map(c=>c.text).join('')}}
  const rd=r.body.getReader(),dec=new TextDecoder();let buf='',text='';
  for(;;){const {done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});let i;while((i=buf.indexOf('\n'))>=0){const line=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!line.startsWith('data:'))continue;try{const ev=JSON.parse(line.slice(5));if(ev.type==='content_block_delta'&&ev.delta&&ev.delta.type==='text_delta'){text+=ev.delta.text;o.onText({text})}else if(ev.type==='error')throw{message:ev.error?.message}}catch(err){if(err&&err.message)throw err}}}
  return{text}}
SAMPLE=function(input,o){const msgs=typeof input==='string'?[{role:'user',content:input}]:input;return claudeCall(msgs,o)};
SAMPLE.json=async(prompt,o)=>{const r=await claudeCall([{role:'user',content:prompt+'\n\nأجب بكائن JSON صالح فقط دون أي نص قبله أو بعده.'}],{...(o||{}),max:800});const m=r.text.match(/\{[\s\S]*\}/);if(!m)throw{message:'لم أفهم الصورة، جرّب صورة أوضح'};return JSON.parse(m[0])};
A.aiSetup=()=>{const adm=can('admin');openForm({title:'الذكاء الاصطناعي (Claude)',top:`<div class="note"><p style="margin-top:0">يشغّل المساعد الذكي، وقراءة الفواتير، والتعرف على الأجهزة من الصور، وتحليل النباتات، والفحوصات الأولية للأعطال.</p><p>أنشئ مفتاحاً من <b dir="ltr">console.anthropic.com</b> ← API Keys، واشحن رصيداً بسيطاً (الاستخدام العائلي يكلّف عادةً أقل من دولار شهرياً). تُرسل النصوص والصور إلى Anthropic للمعالجة فقط، ولا تُستخدم لتدريب النماذج.</p></div>`,
  fields:[{k:'key',label:'مفتاح Claude API',type:'password',ph:'sk-ant-…'},{k:'model',label:'النموذج',type:'select',options:[['claude-sonnet-5-5','Claude Sonnet 5.5 (موصى به)'],['claude-haiku-5-5','Claude Haiku 5.5 (أسرع وأوفر)'],['claude-opus-5-5','Claude Opus 5.5 (الأقوى)']]},adm&&{k:'share',label:'مشاركة المفتاح مع أفراد المنزل (يستخدمونه دون إدخاله)',type:'check'},adm&&{k:'on',label:'تفعيل المزايا الذكية في هذا المنزل',type:'check'}],
  data:{key:(()=>{try{return localStorage.getItem('bayt-aikey')||''}catch(_){return''}})(),model:AIM(),share:!!H().aiKey,on:H().ai!==false},submit:'حفظ واختبار',
  onSave:async v=>{try{if(v.key)localStorage.setItem('bayt-aikey',v.key);else localStorage.removeItem('bayt-aikey');localStorage.setItem('bayt-aimodel',v.model)}catch(_){}
    if(adm)upd('homes',H().id,{aiKey:v.share?(v.key||H().aiKey||''):'',aiModel:v.model,ai:!!v.on},'إعداد الذكاء الاصطناعي');
    if(AIK()){toast('جاري اختبار المفتاح…');try{await claudeCall([{role:'user',content:'قل: جاهز'}],{max:10});toast('✓ الذكاء الاصطناعي يعمل')}catch(e){toast(aiErr(e));return false}}}})};

/* push notifications from the family (Firebase Cloud Messaging) */
let pushInit=false;
function saveToken(tok){const m=me();if(!m||!tok)return;const t=m.tokens||[];if(t.includes(tok))return;save('members',{...JSON.parse(JSON.stringify(m)),tokens:[...t.slice(-4),tok]},'',true)}
async function webPushToken(){try{if(!FB.isSupported||!(await FB.isSupported()))return false;const reg=await navigator.serviceWorker.ready;const tok=await FB.getToken(FB.getMessaging(FBAPP),{vapidKey:window.FIREBASE_VAPID_KEY,serviceWorkerRegistration:reg});saveToken(tok);return !!tok}catch(e){return false}}
function initPush(){if(pushInit||!me()||MODE!=='cloud')return;
  if(NATIVE&&window.ANDROID_PUSH&&CAP.PushNotifications){pushInit=true;const PN=CAP.PushNotifications;PN.addListener('registration',t=>saveToken(t.value));PN.addListener('pushNotificationActionPerformed',a=>{const h=a.notification&&a.notification.data&&a.notification.data.href;if(h)location.hash=h});
    PN.checkPermissions().then(p=>p.receive==='granted'?p:PN.requestPermissions()).then(p=>{if(p.receive==='granted')PN.register()}).catch(()=>{})}
  else if(!NATIVE&&window.FIREBASE_VAPID_KEY&&'Notification' in window&&Notification.permission==='granted'){pushInit=true;webPushToken()}}
A.webPush=async()=>{if(!('Notification' in window)||!('serviceWorker' in navigator)){toast('هذا المتصفح لا يدعم الإشعارات. على iPhone أضف التطبيق إلى الشاشة الرئيسية ثم افتحه منها');return}
  const p=await Notification.requestPermission();if(p!=='granted'){toast('لم يُسمح بالإشعارات');return}toast((await webPushToken())?'✓ تم تفعيل الإشعارات على هذا الجهاز':'تعذر التفعيل، تأكد من مفتاح VAPID في config.js')};
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});

/* Android back button */
if(NATIVE&&CAP.App){CAP.App.addListener('backButton',({canGoBack})=>{if($('.big')){$('.big').remove();return}if($('#modal').innerHTML){closeModal();return}if(location.hash&&location.hash!=='#home'&&canGoBack)history.back();else CAP.App.exitApp()})}
/* offline shell for the web/iPhone version */
if(!NATIVE&&'serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});

