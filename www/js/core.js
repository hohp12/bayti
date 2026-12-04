const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const COLS=['homes','members','sections','items','issues','tasks','plants','zones','techs','expenses','stock','safety','audit','notifs','records'];
const S={};COLS.forEach(c=>S[c]=[]);
let DB=null,UID=null,ASSETS=null,SAMPLE=null,DICT=null,DL=null,MODE='local',RO=false,LOADED=false,STALE=false;
const APPV='3.0.1';
const NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const CAP=NATIVE?(window.Capacitor.Plugins||{}):{};
const CFG=window.FIREBASE_CONFIG&&window.FIREBASE_CONFIG.apiKey&&!/ضع|PASTE/.test(window.FIREBASE_CONFIG.apiKey)?window.FIREBASE_CONFIG:null;
let FBAPP=null,FS=null,AUTH=null,FUSER=null,AUTHED=false,HLOADED=false,FBERR='';const HS={},SUBS={},PEND={};let MYM=[];
const ui={issueTab:'open',taskTab:'due',calMode:'m',calDate:null,calSel:null,calKind:'',calWho:'',month:null,q:'',itemCat:'',itemSt:'',issPri:'',chat:[],open:{},repTab:'issues'};

/* ---------- prefs (per viewer) ---------- */
let P={home:null,digits:'latn',cal:'g',me:{},lang:'ar',theme:'auto',seen:{},v2:1};
try{Object.assign(P,JSON.parse(localStorage.getItem('bayt-prefs')||'{}'))}catch(e){}
if(!P.v2){P.digits='latn';P.v2=1}P.seen=P.seen||{};
const EN=()=>P.lang==='en';const L=(ar,en)=>EN()?en:ar;const LOC=()=>EN()?'en-GB':'ar-OM';
const saveP=()=>{try{localStorage.setItem('bayt-prefs',JSON.stringify(P))}catch(e){}};

/* ---------- formatting ---------- */
const nu=()=>P.digits==='latn'?'latn':'arab';
const N=(n,o)=>new Intl.NumberFormat(LOC()+'-u-nu-'+nu(),o).format(n||0);
const ds=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const toD=s=>new Date(String(s).length<=10?s+'T12:00':s);
const todayS=()=>ds(new Date());
const addDays=(s,n)=>{const d=toD(s);d.setDate(d.getDate()+n);return ds(d)};
const addMonths=(s,n)=>{const d=toD(s),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(day,last));return ds(d)};
const dow=s=>toD(s).getDay();
const dd=(a,b)=>Math.round((toD(b.slice(0,10))-toD(a.slice(0,10)))/864e5);
function fd(s,opt){if(!s)return '—';const d=toD(s);if(isNaN(d))return '—';
  const g=new Intl.DateTimeFormat(LOC()+'-u-ca-gregory-nu-'+nu(),opt||{day:'numeric',month:'short',year:'numeric'}).format(d);
  if(P.cal==='g')return g;const h=new Intl.DateTimeFormat((EN()?'en':'ar-SA')+'-u-ca-islamic-umalqura-nu-'+nu(),{day:'numeric',month:'short',year:'numeric'}).format(d);
  return P.cal==='h'?h:g+' · '+h}
const ft=s=>s?new Intl.DateTimeFormat(LOC()+'-u-nu-'+nu(),{hour:'numeric',minute:'2-digit'}).format(new Date(s)):'';
const fdt=s=>s?fd(s)+' '+ft(s):'—';
const rel=s=>{if(!s)return '';const n=dd(todayS(),s.slice(0,10));if(n===0)return L('اليوم','today');if(n===1)return L('غداً','tomorrow');if(n===-1)return L('أمس','yesterday');return n>0?L('بعد '+N(n)+' يوم','in '+N(n)+' days'):L('منذ '+N(-n)+' يوم',N(-n)+' days ago')};
const normD=v=>String(v??'').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٫,]/g,'.');
const dec=()=>H()?.dec??3;
const curS=()=>{const h=H(),c=h?.cur||'ر.ع.';return EN()?(h?.curEn||(c==='ر.ع.'?'OMR':c)):c};
const money=m=>N((m||0)/10**dec(),{minimumFractionDigits:dec(),maximumFractionDigits:dec()})+' '+curS();
const toMinor=v=>{const x=parseFloat(normD(v));return isNaN(x)?0:Math.round(x*10**dec())};
const fromMinor=m=>m?String(m/10**dec()):'';

/* ---------- labels ---------- */
const PRI={urgent:['عاجل','r'],high:['عالٍ','o'],mid:['متوسط','y'],low:['منخفض','g']};
const IST={new:'جديد',assigned:'مُسند',work:'قيد العمل',wait:'بانتظار قطعة أو فني',fixed:'تم الإصلاح · بانتظار الاعتماد',closed:'مغلق',reopened:'أُعيد فتحه',cancelled:'ملغى'};
const ISTC={new:'p',assigned:'p',work:'y',wait:'y',fixed:'o',closed:'g',reopened:'r',cancelled:''};
const isOpen=i=>!['closed','cancelled'].includes(i.status);
const ITST={ok:['يعمل','g'],needs:['يحتاج صيانة','y'],broken:['معطل','r'],external:['في إصلاح خارجي','o'],out:['خارج الخدمة','']};
const KIND0={maint:'صيانة',clean:'نظافة',garden:'زراعة',buy:'شراء احتياجات',car:'السيارة',money:'فواتير ومدفوعات',errand:'مشاوير',safety:'سلامة',other:'أخرى'};
const KIND=new Proxy({},{get:(o,k)=>KIND0[k]||(typeof k==='string'&&k.startsWith('k_')?k.slice(2):undefined),ownKeys:()=>[...Object.keys(KIND0),...((typeof H==='function'&&H()?.kinds)||[]).map(x=>'k_'+x)],getOwnPropertyDescriptor:(o,k)=>({enumerable:true,configurable:true,value:KIND0[k]||String(k).slice(2)})});
const FREQ={d:'يوم',w:'أسبوع',m:'شهر',y:'سنة',o:'مرة'};
const FREQ1={d:'يومياً',w:'أسبوعياً',m:'شهرياً',y:'سنوياً',o:'مرة واحدة'};
const DAYS=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const PST={ok:['سليمة','g'],care:['تحتاج عناية','y'],sick:['مريضة','r'],dead:['ميتة','']};
const EXC0={maint:'صيانة',groceries:'مقاضي البيت',elec:'كهرباء',water:'ماء',net:'إنترنت واتصالات',garden:'زراعة',clean:'تنظيف',buy:'مشتريات',car:'السيارة',trips:'رحلات',service:'خدمات',bills:'فواتير أخرى',rent:'إيجار',other:'أخرى'};
const EXC=new Proxy({},{get:(o,k)=>EXC0[k]||(typeof k==='string'&&k.startsWith('c_')?k.slice(2):undefined),ownKeys:()=>[...Object.keys(EXC0),...((typeof H==='function'&&H()?.expcats)||[]).map(x=>'c_'+x)],getOwnPropertyDescriptor:(o,k)=>({enumerable:true,configurable:true,value:EXC0[k]||String(k).slice(2)})});
const PAYM={cash:'نقداً',card:'بطاقة',transfer:'تحويل',other:'أخرى'};
const SAFT={valve:'محبس مياه',breaker:'قاطع كهرباء',gas:'مفتاح غاز',ext:'طفاية حريق',aid:'إسعافات أولية',alarm:'جهاز إنذار',cam:'كاميرا مراقبة',other:'أخرى'};
const PERMS={sec_add:'إضافة الأقسام مباشرة (دون طلب موافقة)',item_edit:'إضافة وتعديل الأغراض',issue_new:'تسجيل البلاغات',issue_assign:'إسناد البلاغات وتحديد جهة الإصلاح',issue_close:'اعتماد الإصلاح وإغلاق البلاغات',task_add:'إضافة وتعديل المهام الدورية',task_do:'تنفيذ المهام',exp_add:'تسجيل المصروفات',exp_approve:'اعتماد المصروفات',inv_view:'الاطلاع على المصروفات والفواتير',tech_add:'إضافة الفنيين والموردين',stock:'إدارة المخزون',safety:'إدارة الأمن والسلامة',admin:'الإعدادات والصلاحيات والأرشيف وسجل العمليات',money_view:'الاطلاع على قسم المال (الميزانيات والإيجارات والبنك)',people_view:'الاطلاع على قسم الناس والوثائق',salary:'إدارة رواتب العمال',del:'الحذف النهائي للبيانات'};
const ROLES0=[
 {id:'owner',name:'المدير',perms:Object.keys(PERMS)},
 {id:'super',name:'المشرف',perms:Object.keys(PERMS).filter(p=>!['admin','del','salary'].includes(p))},
 {id:'family',name:'فرد',perms:['issue_new','task_do','exp_add','item_edit','inv_view','people_view']},
 {id:'worker',name:'عامل',perms:['issue_new','task_do']}];
const ROLE_ALIAS={staff:'worker',tech:'worker',viewer:'family'};
const CATS0=['تكييف','كهرباء وإنارة','سباكة ومياه','أجهزة مطبخ','أجهزة منزلية','أثاث','أبواب ونوافذ وأقفال','أمن وكاميرات','شبكات وإنترنت','ري وحدائق','طاقة شمسية','أخرى'];
const SPECS0=['كهربائي','فني تكييف','سباك','فني كاميرات','فني شبكات','نجار','فني ألمنيوم','عامل زراعة','شركة تنظيف','فني أجهزة منزلية','صباغ','أخرى'];
const STC0=['قطع غيار','لمبات','أدوات صيانة','مواد تنظيف','أسمدة ومبيدات','فلاتر','أخرى'];
const SOS0=[{name:'الطوارئ الموحد (شرطة، إسعاف، إطفاء)',num:'9999'}];
const CARDS0=[
 {t:'تسرب غاز',b:'لا تشغّل أي مفتاح كهرباء ولا تشعل ناراً. أغلق مفتاح الغاز إن أمكن بأمان. افتح النوافذ واخرج من المنزل. اتصل بالطوارئ من خارج المنزل.'},
 {t:'حريق',b:'أخرج الجميع فوراً واتصل بالطوارئ. استخدم الطفاية فقط إن كان الحريق صغيراً وطريق الخروج خلفك. لا تستخدم الماء على حريق كهربائي أو زيت.'},
 {t:'تسرب ماء',b:'أغلق المحبس الرئيسي أو الفرعي للمنطقة. إذا اقترب الماء من مقابس أو أجهزة، افصل القاطع الخاص بها. صوّر الضرر وسجّل بلاغاً.'},
 {t:'انقطاع كهرباء',b:'تحقق هل الانقطاع في المنزل فقط. افحص القاطع الرئيسي. إذا فصل القاطع مرة أخرى بعد إرجاعه فلا تكرر، واطلب كهربائياً.'}];
const TASK_TPL=[['تنظيف فلاتر المكيف','m',1,'maint'],['تنظيف المكيفات بالكامل','m',3,'maint'],['تنظيف خزانات المياه','m',6,'maint'],['فحص مضخات المياه','m',1,'maint'],['فحص تسربات المياه','m',1,'maint'],['فحص الإنارة الخارجية','m',1,'maint'],['تنظيف المصارف','m',3,'maint'],['صيانة الأبواب والأقفال','m',6,'maint'],['تنظيف الحديقة','w',1,'garden'],['فحص كاميرات المراقبة','m',1,'safety'],['فحص طفايات الحريق','m',1,'safety'],['فحص أجهزة الإنذار','m',1,'safety'],['دفع فاتورة الكهرباء والماء','m',1,'money'],['تنظيف المنزل الشامل','w',1,'clean']];
const HOME_TPL={
 villa:{n:'فيلا',d:'طابقان وحوش وحديقة',secs:[['الطابق الأرضي',['المجلس','الصالة','المطبخ','حمام الضيوف']],['الطابق الأول',['غرفة النوم الرئيسية','غرفة نوم ٢','غرفة نوم ٣','الحمام']],['الحوش الخارجي',['الحديقة','المواقف','خزان المياه','غرفة المضخات']],['السطح',[]]],tasks:'all'},
 apt:{n:'شقة',d:'طابق واحد بلا حديقة',secs:[['الشقة',['الصالة','المطبخ','غرفة النوم الرئيسية','غرفة نوم ٢','الحمام']],['البلكونة',[]]],tasks:[0,1,4,6,7,10,11,12,13]},
 farm:{n:'مزرعة',d:'زراعة ومضخات وسكن',secs:[['المزرعة',['مناطق الزراعة','غرفة المضخات','المخزن']],['السكن',['المجلس','المطبخ','الحمام']]],tasks:[0,2,3,4,8,10,12]},
 rest:{n:'استراحة',d:'مجلس ومسبح وحديقة',secs:[['الاستراحة',['المجلس','المطبخ','الحمامات']],['الخارج',['المسبح','الحديقة','الجلسة الخارجية']]],tasks:[0,1,2,3,4,8,10,11]},
 empty:{n:'أخرى',d:'أي نوع آخر',secs:[],tasks:[]}};

/* ---------- icons ---------- */
const IC={
 today:'<path d="M4 6h16v14H4z"/><path d="M4 10h16M9 3v4M15 3v4"/>',
 home:'<path d="M3 11 12 4l9 7v9H3z"/><path d="M9 20v-6h6v6"/>',
 issues:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
 tasks:'<path d="M4 12a8 8 0 1 0 2.3-5.6L4 9"/><path d="M4 4v5h5M12 8v4l3 2"/>',
 more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
 items:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h5"/>',
 garden:'<path d="M12 21v-9"/><path d="M12 12c0-4 3-7 8-7 0 5-3 7-8 7zM12 14c0-3-2-6-7-6 0 4 2 6 7 6z"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 money:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
 techs:'<path d="M14 7a4 4 0 1 0 0 .1M4 20a8 8 0 0 1 10-7"/><path d="m16 15 2 2 4-4"/>',
 stock:'<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
 safety:'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="M9 12l2 2 4-4"/>',
 reports:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 ai:'<path d="M12 3l1.8 4.5L18 9l-4.2 1.5L12 15l-1.8-4.5L6 9l4.2-1.5z"/><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
 audit:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7M9 7h4"/>',
 mine:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 archive:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9M10 13h4"/>',
 plan:'<path d="M3 4h18v16H3z"/><path d="M3 11h8v9M11 4v4M15 11h6"/>',
 cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'};
const ico=(k,cls='')=>`<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${IC[k]||''}</svg>`;
const NAV=[['today','اليوم'],['mine','مهامي'],['home','المنزل والأقسام'],['plan','مخطط المنزل 2D و3D'],['items','الأجهزة والموجودات'],['issues','البلاغات والأعطال'],['tasks','المهام الدورية'],['garden','الزراعة والري'],['cal','التقويم'],['money','المصروفات والميزانية'],['techs','الأفراد والفنيون'],['stock','المخزون وقطع الغيار'],['safety','الأمن والسلامة'],['reports','التقارير'],['ai','المساعد الذكي'],['settings','الإعدادات والصلاحيات'],['audit','سجل العمليات'],['archive','الأرشيف']];

/* ---------- data access ---------- */
const H=()=>{const hs=S.homes.filter(h=>!h.archived);return hs.find(h=>h.id===P.home)||(UID?hs.find(h=>S.members.some(m=>m.homeId===h.id&&m.uid===UID&&!m.pending&&!m.archived)):null)||hs[0]||null};
const inH=c=>{const h=H();return h?S[c].filter(x=>x.homeId===h.id&&!x.archived&&!x.pending):[]};
const byId=(c,id)=>id?S[c].find(x=>x.id===id):null;
const me=()=>{const h=H();if(!h)return null;return S.members.find(m=>m.homeId===h.id&&!m.archived&&!m.pending&&(MODE==='cloud'?(UID&&m.uid===UID):m.id===P.me[h.id]))||null};
const roleOf=m=>{if(!m)return;const id=ROLE_ALIAS[m.roleId]&&!(H()?.roles||[]).some(r=>r.id===m.roleId)?ROLE_ALIAS[m.roleId]:m.roleId;return (H()?.roles||ROLES0).find(r=>r.id===id)||ROLES0.find(r=>r.id===id)};
const can=p=>{const m=me();if(!m||m.active===false||RO)return false;if(m.roleId==='owner')return true;if((m.deny||[]).includes(p))return false;return !!(roleOf(m)?.perms||[]).includes(p)||(m.extra||[]).includes(p)};
const isOwner=()=>me()?.roleId==='owner';const isWorker=()=>roleOf(me())?.id==='worker';
const who=id=>{const m=byId('members',id);return m?m.name:(byId('techs',id)?.name||'')};
const secName=id=>byId('sections',id)?.name||'';
const secPath=id=>{const out=[];let s=byId('sections',id),g=0;while(s&&g++<40){out.unshift(s);s=byId('sections',s.parent)}return out};
const secLabel=id=>secPath(id).map(s=>s.name).join(' › ');
const desc=id=>{const all=inH('sections'),out=new Set([id]);let added=true;while(added){added=false;for(const s of all)if(!out.has(s.id)&&out.has(s.parent)){out.add(s.id);added=true}}return out};
const scopeOK=secId=>{const m=me();if(!m||!m.scope||!m.scope.length||!secId)return true;return m.scope.some(s=>desc(s).has(secId))};

/* ---------- local store ---------- */
const LKEY='bayt-data-v1';
function loadLocal(){try{const j=JSON.parse(localStorage.getItem(LKEY)||'{}');COLS.forEach(c=>S[c]=Object.values(j[c]||{}))}catch(e){}}
let lsT=0;function saveLocal(){clearTimeout(lsT);lsT=setTimeout(()=>{try{const o={};COLS.forEach(c=>{o[c]={};S[c].forEach(d=>o[c][d.id]=d)});localStorage.setItem(LKEY,JSON.stringify(o))}catch(e){toast('تعذر الحفظ في المتصفح: المساحة ممتلئة')}},150)}
const QQ={};
function cloudSet(col,obj){return FB.setDoc(FB.doc(FS,col,obj.id),JSON.parse(JSON.stringify(obj)))}
function persist(col,obj){return cloudSet(col,obj).catch(e=>{const c=e&&e.code||'';toast(c.includes('permission')?'لا تملك صلاحية حفظ هذا العنصر':c.includes('resource-exhausted')?'تجاوزت الحد المجاني اليومي لقاعدة البيانات':String(e&&e.message||'').includes('longer than')||c.includes('invalid-argument')?'العنصر كبير جداً: قلّل عدد الصور':'تعذر الحفظ، ستتم المحاولة عند عودة الاتصال')})}
function syncUids(hid){const h=byId('homes',hid);if(!h||MODE!=='cloud')return;const mine=S.members.find(m=>m.homeId===hid&&m.uid===UID&&!m.archived);if(!mine||mine.roleId!=='owner')return;
  const act=S.members.filter(m=>m.homeId===hid&&m.uid&&!m.pending&&!m.archived&&m.active!==false);const want=[...new Set(act.map(m=>m.uid))];if(!want.includes(UID))want.push(UID);
  const own=[...new Set(act.filter(m=>m.roleId==='owner').map(m=>m.uid))];if(!own.includes(UID))own.push(UID);
  const same=(a,b)=>a.length===b.length&&a.every(u=>b.includes(u));if(same(want,h.uids||[])&&same(own,h.owners||[]))return;save('homes',{...JSON.parse(JSON.stringify(h)),uids:want,owners:own},'',true)}
const SKIP=new Set(['tokens','updatedAt','updatedBy','history','comments','log','moves','photos','after','growth','care','movements','roles','quotes','parts']);
const short=v=>{if(v==null||v==='')return '—';if(typeof v==='object')return Array.isArray(v)?N(v.length)+' عنصر':'…';return String(v).slice(0,60)};
function save(col,obj,action,quiet){
  if(RO){toast('هذا الحساب للعرض فقط');return}
  const before=S[col].find(x=>x.id===obj.id);const b=before?JSON.parse(JSON.stringify(before)):null;
  if(!obj.id)obj.id=rid();
  if(!obj.homeId&&col!=='homes')obj.homeId=H()?.id;
  if(!obj.createdAt)obj.createdAt=new Date().toISOString();
  obj.updatedAt=new Date().toISOString();obj.updatedBy=me()?.id||null;
  const i=S[col].findIndex(x=>x.id===obj.id);if(i>=0)S[col][i]=obj;else S[col].push(obj);
  if(MODE==='cloud'){persist(col,obj);if(col==='members'&&obj.homeId&&S.homes.some(x=>x.id===obj.homeId))setTimeout(()=>syncUids(obj.homeId),0)}else saveLocal();
  if(col!=='audit'&&col!=='notifs'&&!quiet){
    const ch=[];if(b){for(const k of new Set([...Object.keys(b),...Object.keys(obj)])){if(SKIP.has(k))continue;if(JSON.stringify(b[k])!==JSON.stringify(obj[k]))ch.push({f:k,b:short(b[k]),a:short(obj[k])})}}
    save('audit',{id:rid(),homeId:obj.homeId||obj.id,at:new Date().toISOString(),by:me()?.id||null,col,ref:obj.id,name:obj.name||obj.title||'',action:action||(b?'تعديل':'إضافة'),ch:ch.slice(0,12)});
  }
  draw();return obj}
const upd=(col,id,patch,action)=>{const o=byId(col,id);if(!o)return;return save(col,Object.assign(JSON.parse(JSON.stringify(o)),patch),action)};
function notify(to,text,href,type){to=[...new Set((to||[]).filter(Boolean))].filter(x=>x!==me()?.id);if(!to.length)return;
  save('notifs',{id:rid(),to,text,href,type:type||'info',at:new Date().toISOString(),readBy:[]})}
const admins=()=>inH('members').filter(m=>m.active!==false&&(m.roleId==='owner'||m.roleId==='super')).map(m=>m.id);
const withPerm=p=>inH('members').filter(m=>m.active!==false&&(m.roleId==='owner'||(roleOf(m)?.perms||[]).includes(p)||(m.extra||[]).includes(p))).map(m=>m.id);

/* ---------- media ---------- */
const okRef=r=>typeof r==='string'&&(/^lv?:[a-z0-9]+\|data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(r)||/^[av]:[\w.\-~:@+]+$/.test(r)||/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(r));
const src=r=>/^lv?:/.test(r)?r.slice(r.indexOf('|')+1):(r[0]==='a'||r[0]==='v')&&r[1]===':'?'/_blob/'+encodeURIComponent(r.slice(2)):r;
const media=r=>!okRef(r)?'':r.startsWith('lv:')?`<span class="vth"><img src="${esc(src(r))}" alt="" data-big="${esc(r)}"><i>▶</i></span>`:r.startsWith('v:')?`<video src="${esc(src(r))}" data-big="${esc(r)}" muted playsinline preload="metadata"></video>`:`<img src="${esc(src(r))}" alt="" loading="lazy" data-big="${esc(r)}">`;
const pics=a=>(a||[]).filter(okRef).length?`<div class="pics">${a.filter(okRef).map(media).join('')}</div>`:'';
const thumb=(a,k)=>{const r=(a||[]).find(x=>okRef(x)&&!x.startsWith('v:'));return r?`<img class="th" src="${esc(src(r))}" alt="">`:`<span class="th">${ico(k||'items')}</span>`};
async function shrink(file,max,q){const bmp=await createImageBitmap(file);const s=Math.min(1,max/Math.max(bmp.width,bmp.height));const c=document.createElement('canvas');c.width=Math.round(bmp.width*s);c.height=Math.round(bmp.height*s);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return c}
/* full-quality photos and videos stay on this device (IndexedDB); a small preview is synced */
const MDB=(()=>{let pr=null;const open=()=>pr||(pr=new Promise((res,rej)=>{const r=indexedDB.open('bayt-media',1);r.onupgradeneeded=()=>r.result.createObjectStore('m');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
  return{async put(k,v){const db=await open();return new Promise((res,rej)=>{const t=db.transaction('m','readwrite');t.objectStore('m').put(v,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})},
    async get(k){try{const db=await open();return await new Promise(res=>{const q=db.transaction('m').objectStore('m').get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})}catch(_){return null}},
    async keys(){try{const db=await open();return await new Promise(res=>{const q=db.transaction('m').objectStore('m').getAllKeys();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res([])})}catch(_){return[]}}}})();
async function videoPoster(file){try{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=URL.createObjectURL(file);
    await new Promise((res,rej)=>{v.onloadeddata=res;v.onerror=rej;setTimeout(rej,8000)});v.currentTime=Math.min(.5,(v.duration||1)/3);await new Promise(r=>{v.onseeked=r;setTimeout(r,1500)});
    const k=Math.min(1,480/Math.max(v.videoWidth,v.videoHeight));const c=document.createElement('canvas');c.width=Math.max(2,Math.round(v.videoWidth*k));c.height=Math.max(2,Math.round(v.videoHeight*k));c.getContext('2d').drawImage(v,0,0,c.width,c.height);URL.revokeObjectURL(v.src);return c.toDataURL('image/jpeg',.6)}
  catch(e){const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d');x.fillStyle='#0e3b43';x.fillRect(0,0,160,160);x.fillStyle='#fff';x.beginPath();x.moveTo(60,45);x.lineTo(115,80);x.lineTo(60,115);x.fill();return c.toDataURL('image/jpeg',.7)}}
async function storeMedia(file){const loc=P.localMedia!=='0';const id=rid().replace(/[^a-z0-9]/g,'');
  if(file.type.startsWith('video/')){if(!loc)throw new Error('فعّل «حفظ الصور والفيديو على الجهاز» من الإعدادات لإضافة فيديو');await MDB.put(id,file);return 'lv:'+id+'|'+await videoPoster(file)}
  if(loc){const big=await shrink(file,2560);const blob=await new Promise(r=>big.toBlob(r,'image/jpeg',.9));await MDB.put(id,blob);const th=await shrink(file,480);return 'l:'+id+'|'+th.toDataURL('image/jpeg',.62)}
  const c=await shrink(file,MODE==='cloud'?760:560);return c.toDataURL('image/jpeg',.66)}

/* ---------- ui helpers ---------- */
let tT=0;function toast(t){let el=$('.toast');if(!el){el=document.createElement('div');el.className='toast';el.setAttribute('role','status');document.body.append(el)}el.textContent=t;clearTimeout(tT);tT=setTimeout(()=>el.remove(),3200)}
const chip=(t,c='')=>`<span class="chip ${c}">${esc(t)}</span>`;
const empty=(t,b='')=>`<div class="empty">${esc(t)}${b?'<div style="margin-top:10px">'+b+'</div>':''}</div>`;
const btn=(t,a,id='',cls='')=>`<button class="btn ${cls}" data-a="${a}" data-id="${esc(id)}">${esc(t)}</button>`;
const row=(href,thumbH,title,sub,end)=>`<a class="row" href="#${esc(href)}">${thumbH||''}<div class="t"><b>${esc(title)}</b>${sub?`<small>${sub}</small>`:''}</div><div class="e">${end||''}</div></a>`;
const sec=(title,n,body,act)=>`<section class="sec"><h2>${esc(title)}${n!=null?` <span class="n">${N(n)}</span>`:''}<span style="flex:1"></span>${act||''}</h2>${body}</section>`;
const opts=(arr,sel,blank)=>(blank!=null?`<option value="">${esc(blank)}</option>`:'')+arr.map(([v,l])=>`<option value="${esc(v)}"${String(v)===String(sel??'')?' selected':''}>${esc(l)}</option>`).join('');
const memOpts=()=>inH('members').filter(m=>m.active!==false).map(m=>[m.id,m.name]);
const techOpts=()=>inH('techs').map(t=>[t.id,t.name+(t.spec?' · '+t.spec:'')]);
const secOpts=()=>{const out=[];const walk=(p,dep)=>inH('sections').filter(s=>(s.parent||'')===(p||'')).sort((a,b)=>(a.order||0)-(b.order||0)||a.name.localeCompare(b.name,'ar')).forEach(s=>{if(scopeOK(s.id))out.push([s.id,'— '.repeat(dep)+s.name]);walk(s.id,dep+1)});walk('',0);return out};
const itemOpts=()=>inH('items').map(i=>[i.id,i.name+(i.secId?' · '+secName(i.secId):'')]);

/* ---------- modal + form builder ---------- */
function modal(title,body){$('#modal').innerHTML=`<div class="ov" data-ov><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="sh"><h2>${esc(title)}</h2><button class="btn ghost sm" data-a="close" aria-label="إغلاق">✕</button></div>${body}</div></div>`;const f=$('#modal input,#modal textarea,#modal select');if(f&&matchMedia('(min-width:700px)').matches)f.focus()}
function closeModal(){$('#modal').innerHTML='';stopMic()}
function field(f,v){const id='f_'+f.k;const L=`<span>${esc(f.label)}${f.req?' *':''}</span>`;
  if(f.type==='html')return f.html;
  if(f.type==='check')return `<label class="ck"><input type="checkbox" id="${id}"${v?' checked':''}> ${esc(f.label)}</label>`;
  if(f.type==='multi')return `<div class="f"><span class="note">${esc(f.label)}</span><div class="cks" id="${id}">${f.options.map(([k,l])=>`<label class="ck"><input type="checkbox" value="${esc(k)}"${(v||[]).includes(k)?' checked':''}> ${esc(l)}</label>`).join('')}</div></div>`;
  if(f.type==='photos'){const arr=(v||[]).filter(okRef);return `<div class="f"><span class="note">${esc(f.label)}</span><div class="ph" id="${id}" data-v="${esc(JSON.stringify(arr))}">${phInner(arr)}<label>＋<input type="file" accept="${ASSETS||P.localMedia!=='0'?'image/*,video/*':'image/*'}" multiple data-ph="${id}"></label></div></div>`}
  if(f.type==='stars')return `<div class="f"><span class="note">${esc(f.label)}</span><div class="stars" id="${id}" data-v="${+v||0}">${[1,2,3,4,5].map(n=>`<button type="button" data-star="${n}" class="${n<=(+v||0)?'on':''}" aria-label="${n}">★</button>`).join('')}</div></div>`;
  let inp;
  if(f.type==='select')inp=`<select id="${id}"${f.req?' required':''}>${opts(f.options,v,f.blank)}</select>`;
  else if(f.type==='textarea'||f.type==='lines')inp=`<textarea id="${id}"${f.req?' required':''} placeholder="${esc(f.ph||'')}">${esc(f.type==='lines'?(v||[]).join('\n'):v)}</textarea>`+(f.mic&&DICT?`<button type="button" class="mic" data-mic="${id}">🎙 تسجيل صوتي</button>`:'');
  else if(f.type==='money')inp=`<input id="${id}" inputmode="decimal" value="${esc(fromMinor(v))}" placeholder="0.000">`;
  else inp=`<input id="${id}" type="${f.type||'text'}"${f.type==='number'?' inputmode="decimal" step="any"':''} value="${esc(v??'')}"${f.req?' required':''} placeholder="${esc(f.ph||'')}">`;
  return `<label class="f">${L}${inp}${f.hint?`<span class="note">${esc(f.hint)}</span>`:''}</label>`}
const phInner=arr=>arr.map((r,i)=>`<span class="pi">${media(r)}<button type="button" data-phdel="${i}" aria-label="حذف">×</button></span>`).join('');
function openForm(o){const fs=o.fields.filter(Boolean);let rows='',buf=[];
  const flush=()=>{if(buf.length){rows+=buf.length>1?`<div class="two">${buf.join('')}</div>`:buf[0];buf=[]}};
  for(const f of fs){const h=field(f,o.data?.[f.k]);if(f.half){buf.push(h);if(buf.length===2)flush()}else{flush();rows+=h}}flush();
  modal(o.title,`<form class="fm" id="fm">${o.top||''}${rows}<div class="btns" style="margin-top:6px"><button class="btn" type="submit">${esc(o.submit||'حفظ')}</button><button class="btn ghost" type="button" data-a="close">إلغاء</button></div></form>`);
  $('#fm').onsubmit=async e=>{e.preventDefault();const v={};
    for(const f of fs){if(f.type==='html')continue;const el=$('#f_'+f.k);if(!el)continue;
      if(f.type==='check')v[f.k]=el.checked;else if(f.type==='multi')v[f.k]=$$('input:checked',el).map(x=>x.value);
      else if(f.type==='photos')v[f.k]=JSON.parse(el.dataset.v||'[]');else if(f.type==='stars')v[f.k]=+el.dataset.v||0;
      else if(f.type==='money')v[f.k]=toMinor(el.value);else if(f.type==='number')v[f.k]=el.value===''?null:+normD(el.value);
      else if(f.type==='lines')v[f.k]=el.value.split('\n').map(x=>x.trim()).filter(Boolean);else v[f.k]=el.value.trim();
      if(f.req&&(v[f.k]===''||v[f.k]==null||(f.type==='money'&&!v[f.k]))){toast('أكمل: '+f.label);el.focus?.();return}}
    const b=$('#fm button[type=submit]');b.disabled=true;
    try{const r=await o.onSave(v);if(r!==false)closeModal()}catch(err){toast(err?.message||'حدث خطأ')}finally{if(b)b.disabled=false}};
  o.after?.()}
document.addEventListener('change',async e=>{const id=e.target.dataset?.ph;if(!id)return;const box=$('#'+id);const files=[...e.target.files];e.target.value='';
  for(const f of files){try{toast('جاري رفع الملف…');const r=await storeMedia(f);const arr=JSON.parse(box.dataset.v||'[]');arr.push(r);box.dataset.v=JSON.stringify(arr);box.querySelectorAll('.pi').forEach(x=>x.remove());box.insertAdjacentHTML('afterbegin',phInner(arr));toast('تمت الإضافة')}catch(err){toast(err?.message||'تعذر رفع الملف')}}});

/* ---------- dictation ---------- */
let micEl=null;
function stopMic(){if(DICT&&micEl){DICT.stop().catch(()=>{})}micEl=null;$$('.mic.on').forEach(b=>b.classList.remove('on'))}

/* ---------- recurrence ---------- */
function step(t,d){const n=Math.max(1,+t.every||1);
  if(t.freq==='o')return null;
  if(t.freq==='d')return addDays(d,n);
  if(t.freq==='w'){if(t.days&&t.days.length){let x=addDays(d,1);for(let i=0;i<8;i++){if(t.days.includes(dow(x)))break;x=addDays(x,1)}if(dow(x)<=dow(d)&&n>1)x=addDays(x,7*(n-1));return x}return addDays(d,7*n)}
  if(t.freq==='y')return addMonths(d,12*n);
  return addMonths(d,n)}
function firstDue(t,start){if(t.freq==='w'&&t.days&&t.days.length&&!t.days.includes(dow(start)))return step({...t,every:1},start);return start}
function nextAfterDone(t,doneDate){if(t.freq==='o')return null;if(t.base==='schedule'){let x=step(t,t.due),g=0;while(x<=doneDate&&g++<500)x=step(t,x);return x}return step(t,doneDate)}
const taskState=t=>{const td=todayS();if(t.doneOnce)return['منجزة','g'];if(t.paused)return['موقوفة',''];if(t.due<td)return['متأخرة','r'];if(t.due===td)return[t.irr==='auto'?'بانتظار تأكيد التنفيذ':'اليوم','y'];if(dd(td,t.due)<=(+t.remind||1))return['قريبة','p'];return['قادمة','']};
const freqTxt=t=>t.freq==='o'?'مرة واحدة':(+t.every||1)>1?'كل '+N(+t.every)+' '+FREQ[t.freq]:FREQ1[t.freq]+(t.freq==='w'&&t.days?.length?' · '+t.days.map(d=>DAYS[d]).join('، '):'');

/* ---------- status ---------- */
function secStatus(id){const set=desc(id);const td=todayS();
  const iss=inH('issues').filter(i=>isOpen(i)&&set.has(i.secId));
  const itemIds=new Set(inH('items').filter(i=>set.has(i.secId)).map(i=>i.id));
  const tasks=inH('tasks').filter(t=>!t.paused&&(set.has(t.secId)||itemIds.has(t.itemId)));
  if(iss.some(i=>i.priority==='urgent')||tasks.some(t=>t.due<td))return 'r';
  if(iss.length||inH('items').some(i=>itemIds.has(i.id)&&['needs','broken','external'].includes(i.status)))return 'y';
  return 'g'}
const STL={g:'سليم',y:'تحذير',r:'عاجل'};
const repeated=()=>{const H0=H();const n=H0?.repN||3,days=H0?.repDays||90;const from=addDays(todayS(),-days);const c={};inH('issues').forEach(i=>{if(i.itemId&&i.createdAt.slice(0,10)>=from)c[i.itemId]=(c[i.itemId]||0)+1});return Object.entries(c).filter(([,v])=>v>=n).map(([k,v])=>({item:byId('items',k),n:v})).filter(x=>x.item)};

/* ---------- alerts (derived) ---------- */
function alerts(){const m=me();if(!m)return[];const td=todayS(),out=[],mute=new Set(m.mute||[]),adm=can('admin')||m.roleId==='super';
  for(const t of inH('tasks')){if(t.paused)continue;const mine=t.who===m.id;
    if(t.due<td&&(mine||adm)&&!mute.has('task'))out.push({c:'r',t:`تأخرت مهمة «${t.name}» منذ ${fd(t.due)}`,h:'task-'+t.id});
    else if(mine&&t.due>=td&&dd(td,t.due)<=(+t.remind||1)&&!mute.has('task'))out.push({c:'p',t:`اقترب موعد «${t.name}»: ${rel(t.due)}`,h:'task-'+t.id})}
  for(const i of inH('issues')){if(!isOpen(i))continue;
    if(i.priority==='urgent'&&(adm||i.who===m.id))out.push({c:'r',t:`بلاغ عاجل: ${i.title}`,h:'issue-'+i.id});
    if(i.status==='fixed'&&can('issue_close')&&i.fixedBy!==m.id&&!mute.has('approval'))out.push({c:'y',t:`بانتظار اعتمادك: ${i.title}`,h:'issue-'+i.id})}
  if(adm&&!mute.has('warranty'))for(const it of inH('items')){if(it.warranty){const n=dd(td,it.warranty);if(n>=0&&n<=(H()?.warnDays||30))out.push({c:'y',t:`ينتهي ضمان «${it.name}» ${rel(it.warranty)}`,h:'item-'+it.id})}}
  if((adm||can('stock'))&&!mute.has('stock'))for(const s of inH('stock'))if((+s.qty||0)<=(+s.min||0))out.push({c:'y',t:`المخزون منخفض: ${s.name} (${N(+s.qty||0)})`,h:'stock'});
  if(adm&&!mute.has('budget')){const b=budgetState();b.forEach(x=>{if(x.limit&&x.spent/x.limit>=(H()?.budgetWarn||80)/100)out.push({c:x.spent>x.limit?'r':'y',t:`${x.name}: صُرف ${N(Math.round(x.spent/x.limit*100))}٪ من ميزانية الشهر`,h:'money'})})}
  if(adm)repeated().forEach(r=>out.push({c:'y',t:`عطل متكرر: «${r.item.name}» ${N(r.n)} بلاغات`,h:'item-'+r.item.id}));
  if(adm&&!mute.has('approval')){const ps=S.sections.filter(s=>s.homeId===H().id&&s.pending&&!s.archived).length+S.members.filter(x=>x.homeId===H().id&&x.pending&&!x.archived).length+inH('expenses').filter(e=>e.status==='pending').length;if(ps)out.push({c:'p',t:`لديك ${N(ps)} طلب موافقة`,h:'today'})}
  for(const s of inH('safety'))if(s.expiry&&adm){const n=dd(td,s.expiry);if(n<=30)out.push({c:n<0?'r':'y',t:`${SAFT[s.type]||''} «${s.name}»: ${n<0?'منتهية الصلاحية':'تنتهي صلاحيتها '+rel(s.expiry)}`,h:'safety'})}
  return out}
const myNotifs=()=>{const m=me();if(!m)return[];return inH('notifs').filter(n=>(n.to||[]).includes(m.id)&&!(m.mute||[]).includes(n.type)).sort((a,b)=>b.at.localeCompare(a.at))};

