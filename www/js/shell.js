/* ================= v2 shell: top bar, ☰ drawer, bottom bar, back arrows, badges ================= */
Object.assign(IC,{
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 gear:'<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 bell:'<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 sos:'<path d="M12 3 2 20h20z"/><path d="M12 9v5M12 17v.5"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 homes:'<path d="M2 12 8 7l6 5v8H2z"/><path d="M14 9l4-3 4 3v11h-8"/>',
 logout:'<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
 works:'<path d="M12 5v14M5 12h14"/>',
 people:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14a5 5 0 0 1 6 5"/>',
 wallet:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14.5h2"/>',
 doc:'<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="2.5"/><path d="M8 17a4 4 0 0 1 8 0"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 back:'<path d="M9 6l6 6-6 6"/>',
 chev:'<path d="M15 6l-6 6 6 6"/>',
 bank:'<path d="M3 10 12 4l9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>',
 rent:'<path d="M3 11 12 4l9 7v9H3z"/><path d="M10 14h4M12 12v6"/>',
 invoice:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
 budget:'<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6 6"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 cube:'<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>',
 share:'<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v8h14v-8"/>',
 msg:'<path d="M4 4h16v12H8l-4 4z"/>'
});
const ROOTS=new Set(['home','money','works','people','more']);
const TABOF=v=>({home:'home',sections:'home',sec:'home',plan:'home',d3:'home',items:'home',item:'home',garden:'more',plant:'more',stock:'more',safety:'more',
  money:'money',budget:'money',lease:'money',invoices:'money',bank:'money',reports:'money',wallet:'people',
  works:'works',today:'works',mine:'works',issues:'works',issue:'works',tasks:'works',task:'works',cal:'works',
  people:'people',techs:'people',tech:'people',docs:'people',doc:'people',member:'people'})[v]||'more';
const PARENT={sec:'sections',item:'items',issue:'works',task:'works',plant:'garden',tech:'people',doc:'people',sections:'home',items:'home',plan:'home',d3:'home',
  issues:'works',tasks:'works',cal:'works',mine:'works',budget:'money',lease:'money',invoices:'money',bank:'money',reports:'money',wallet:'people',member:'people',docs:'people',techs:'people'};
let NAVDEPTH=0;addEventListener('hashchange',()=>{NAVDEPTH++});
A.back=()=>{const [v]=(location.hash.slice(1)||'home').split('-');if(NAVDEPTH>0&&history.length>1){NAVDEPTH-=2;history.back()}else location.hash=PARENT[v]||'home'};

/* notification badge: seen alerts lose the orange colour and the count, and come back after N days if still open */
const alertKey=a=>a.h+'|'+a.t.replace(/[\d٠-٩]+/g,'#');
const remindMs=()=>(+(H()?.remindEvery)||3)*864e5;
function seenMap(){const m=me();if(!m)return{};return P.seen[m.id]||(P.seen[m.id]={})}
function unseenAlerts(){const s=seenMap(),now=Date.now();return alerts().filter(a=>{const t=s[alertKey(a)];return !t||now-t>remindMs()})}
function markAlertsSeen(){const s=seenMap(),now=Date.now();alerts().forEach(a=>{const k=alertKey(a);if(!s[k]||now-s[k]>remindMs())s[k]=now});
  const keep=new Set(alerts().map(alertKey));for(const k in s)if(!keep.has(k))delete s[k];saveP()}
const badgeCount=()=>{const m=me();if(!m)return 0;return unseenAlerts().length+myNotifs().filter(n=>!(n.readBy||[]).includes(m.id)).length};

function applyLookAndLang(){const r=document.documentElement;const t=P.theme||'auto';if(t==='auto')delete r.dataset.theme;else r.dataset.theme=t;
  r.lang=EN()?'en':'ar';r.dir=EN()?'ltr':'rtl'}
function shellChrome(view){const h=H(),m=me(),tab=TABOF(view),cnt=badgeCount();
  $('#top').innerHTML=`<button class="ib menu" data-a="drawer" aria-label="${L('القائمة','Menu')}">${ico('menu')}${cnt?`<span class="dot">${N(Math.min(cnt,99))}</span>`:''}</button>
  <button class="ttl" data-a="homesSheet">${ico('home')}<span>${esc(h?.name||L('بيتي','Bayti'))}</span>${S.homes.filter(x=>!x.archived).length>1?'<i>▾</i>':''}</button>
  <span style="flex:1"></span>${m&&can('issue_new')?`<button class="ib" data-a="capture" aria-label="${L('تسجيل بالصوت','Voice')}">${ico('mic')}</button>`:''}`;
  let tabs=[['home',L('المنزل','Home'),'home'],['money',L('المال','Money'),'money'],['works',L('الأعمال','Works'),'works'],['people',L('الناس','People'),'people'],['more',L('المزيد','More'),'more']].filter(t=>typeof tabOk!=='function'||tabOk(t[0]));if(m&&typeof isWorker==='function'&&isWorker())tabs.splice(tabs.length-1,0,['wallet-'+m.id,L('محفظتي','My wallet'),'wallet']);
  $('#tabbar').innerHTML=tabs.map(([k,l,i])=>`<a href="#${k}" class="${tab===k?'on':''}${k==='works'?' fab':''}">${k==='works'?`<b>${ico('works')}</b>`:ico(i)}<span>${l}</span>${k==='works'&&worksBadge()?`<em>${N(worksBadge())}</em>`:''}</a>`).join('');
  $('#side').innerHTML=tabs.map(([k,l,i])=>`<a href="#${k}" class="${tab===k?'on':''}">${ico(i)}${esc(l)}</a>`).join('')+'<hr>'+drawerItems().map(x=>x.sep?'<hr>':`<a href="${x.href||'#'}" ${x.a?`data-a="${x.a}"`:''} class="${x.cls||''}">${ico(x.i)}${esc(x.l)}${x.badge?`<em>${N(x.badge)}</em>`:''}</a>`).join('')}
function worksBadge(){if(!me())return 0;const td=todayS();return inH('tasks').filter(t=>!t.paused&&!t.doneOnce&&t.due&&t.due<=td&&(t.who===me().id||!t.who)).length+inH('issues').filter(i=>isOpen(i)&&i.priority==='urgent').length}
function drawerItems(){const cnt=badgeCount();return[
  {i:'bell',l:L('الإشعارات','Notifications'),href:'#notifs',badge:cnt},
  {i:'search',l:L('بحث','Search'),a:'search'},
  {i:'sos',l:L('الطوارئ','Emergency'),href:'#sos',cls:'red'},
  {sep:1},
  {i:'homes',l:L('كل الأماكن','All places'),href:'#homes'},
  {i:'ai',l:L('المساعد الذكي','AI assistant'),href:'#ai'},
  {i:'gear',l:L('الإعدادات والصلاحيات','Settings & permissions'),href:'#settings'},
  ...(can('admin')?[{i:'audit',l:L('سجل العمليات','Activity log'),href:'#audit'},{i:'archive',l:L('الأرشيف','Archive'),href:'#archive'}]:[])]}
A.drawer=()=>{const m=me(),h=H();const seg=(k,vals)=>`<div class="seg">${vals.map(([v,l])=>`<button data-a="setPref" data-id="${k}:${v}" class="${(P[k]||'auto')===v?'on':''}">${l}</button>`).join('')}</div>`;
  $('#modal').innerHTML=`<div class="ov dr" data-ov><aside class="drawer" role="dialog" aria-label="${L('القائمة','Menu')}">
  <div class="dhead"><div class="av">${esc((m?.name||'?').slice(0,1))}</div><div><b>${esc(m?.name||'')}</b><small>${esc(roleOf(m)?.name||'')}${h?' · '+esc(h.name):''}</small></div><button class="ib x" data-a="close" aria-label="${L('إغلاق','Close')}">✕</button></div>
  <nav>${drawerItems().map(x=>x.sep?'<hr>':`<a href="${x.href||'#'}" ${x.a?`data-a="${x.a}"`:''} class="${x.cls||''}">${ico(x.i)}<span>${esc(x.l)}</span>${x.badge?`<em>${N(x.badge)}</em>`:''}</a>`).join('')}</nav>
  <div class="dset"><label>${ico('globe')} ${L('اللغة','Language')}</label>${seg('lang',[['ar','العربية'],['en','English']])}
  <label>${ico('sun')} ${L('الإضاءة','Appearance')}</label>${seg('theme',[['light',L('نهاري','Light')],['dark',L('ليلي','Dark')],['auto',L('تلقائي','Auto')]])}</div>
  ${FUSER?`<a class="out" data-a="signOut" href="#">${ico('logout')}<span>${L('تسجيل الخروج','Sign out')}</span></a>`:''}
  <p class="ver">${L('بيتي','Bayti')} ${APPV}</p></aside></div>`};
A.setPref=k=>{const [p,v]=k.split(':');P[p]=v;saveP();applyLookAndLang();closeModal();draw()};
A.homesSheet=()=>{const hs=S.homes.filter(x=>!x.archived);if(hs.length<2){location.hash='homes';return}
  modal(L('اختر المكان','Choose place'),`<div class="list">${hs.map(x=>`<a class="row" href="#home" data-a="pickHome" data-id="${esc(x.id)}"><span class="th">${ico(x.rental?'rent':'home')}</span><div class="t"><b>${esc(x.name)}</b><small>${esc(homeKpi(x.id))}</small></div><div class="e">${x.id===H()?.id?chip(L('الحالي','Current'),'g'):''}</div></a>`).join('')}</div><div class="btns" style="margin-top:12px">${btn(L('＋ مكان جديد','＋ New place'),'newHome','','ghost')}</div>`)};
function homeKpi(hid){const iss=S.issues.filter(i=>i.homeId===hid&&!i.archived&&isOpen(i)).length,td=todayS(),late=S.tasks.filter(t=>t.homeId===hid&&!t.archived&&!t.paused&&t.due&&t.due<td).length;return L(`${N(iss)} بلاغ مفتوح · ${N(late)} متأخر`,`${N(iss)} open issues · ${N(late)} overdue`)}
V.homes=()=>`<div class="hd"><h1>${L('كل الأماكن','All places')}</h1>${btn(L('＋ مكان','＋ Place'),'newHome')}</div><p class="note">${L('لكل منزل بياناته وأفراده المستقلون. المشاركة اختيارية برمز دعوة خاص بكل منزل.','Each home has its own data and members. Sharing is optional through each home\'s invite code.')}</p>
  <div class="grid">${S.homes.filter(x=>!x.archived).map(x=>{const iss=S.issues.filter(i=>i.homeId===x.id&&!i.archived&&isOpen(i)).length,td=todayS(),late=S.tasks.filter(t=>t.homeId===x.id&&!t.archived&&!t.paused&&t.due&&t.due<td).length,due=typeof rentDue==='function'?rentDue(x.id).length:0;
   return `<a class="card hk" href="#home" data-a="pickHome" data-id="${esc(x.id)}"><div class="hd" style="margin:0 0 8px"><h2>${esc(x.name)}</h2>${x.id===H()?.id?chip(L('الحالي','Current'),'g'):''}${x.rental?chip(L('مؤجّر','Rented'),'p'):''}</div><div class="kpis"><div><b>${N(iss)}</b><span>${L('بلاغ مفتوح','open issues')}</span></div><div><b class="${late?'r':''}">${N(late)}</b><span>${L('متأخر','overdue')}</span></div><div><b class="${due?'y':''}">${N(due)}</b><span>${L('إيجار مستحق','rent due')}</span></div></div></a>`}).join('')}</div>`;

/* back arrow on every non-root page */
function injectBack(view){if(ROOTS.has(view))return;const hd=$('#main .hd');const b=`<button class="ib backb" data-a="back" aria-label="${L('رجوع','Back')}">${ico('back')}</button>`;
  if(view==='sos'){const s=$('#main .sosv');if(s)s.insertAdjacentHTML('afterbegin',`<button class="sosback" data-a="back">${ico('back')} ${L('رجوع','Back')}</button>`);return}
  if(hd)hd.insertAdjacentHTML('afterbegin',b);else $('#main').insertAdjacentHTML('afterbegin',`<div class="hd">${b}</div>`)}

/* notifications page: seen = no orange, still listed */
const _notifsV=V.notifs;
V.notifs=()=>{const m=me();if(!m)return '';const s=seenMap(),now=Date.now();const a=alerts();const n=myNotifs();
  setTimeout(()=>{markAlertsSeen();n.filter(x=>!(x.readBy||[]).includes(m.id)).forEach(x=>save('notifs',{...x,readBy:[...(x.readBy||[]),m.id]},'',true));shellChrome('notifs')},900);
  const isNew=x=>{const t=s[alertKey(x)];return !t||now-t>remindMs()};
  return `<div class="hd"><h1>${L('الإشعارات','Notifications')}</h1>${btn(L('التفضيلات','Preferences'),'notifPrefs',m.id,'ghost sm')}${!NATIVE&&window.FIREBASE_VAPID_KEY&&MODE==='cloud'?btn(L('تفعيل إشعارات الجهاز','Enable device alerts'),'webPush','','ghost sm'):''}</div>
  <p class="note">${L('ما تشوفه يختفي لونه البرتقالي ويبقى هنا. إذا ما انحل الأمر يرجع يذكّرك كل '+N(+(H().remindEvery)||3)+' أيام.','Seen items lose their orange mark but stay listed. Unresolved items remind you again every '+N(+(H().remindEvery)||3)+' days.')}</p>
  ${sec(L('تنبيهات حالية','Active alerts'),a.length,`<div class="list">${a.map(x=>`<a class="row ${isNew(x)?'unseen':''}" href="#${esc(x.h)}"><span class="th"><span class="sd ${x.c==='p'?'g':x.c}"></span></span><div class="t"><b>${esc(x.t)}</b></div><div class="e">${isNew(x)?chip(L('جديد','New'),'o'):''}</div></a>`).join('')||empty(L('لا تنبيهات','No alerts'))}</div>`)}
  ${sec(L('السجل','History'),n.length,`<div class="list">${n.slice(0,80).map(x=>{const un=!(x.readBy||[]).includes(m.id);return `<a class="row ${un?'unseen':''}" href="#${esc(x.href||'home')}"><div class="t"><b>${esc(x.text)}</b><small>${esc(fdt(x.at))}</small></div><div class="e">${un?chip(L('جديد','New'),'o'):''}</div></a>`}).join('')||empty(L('لا إشعارات','No notifications'))}</div>`)}`};

/* المزيد: grouped, professional */
V.more=()=>{const G=[
  [L('المنزل','Home'),[['sections','home',L('الأقسام والغرف','Sections & rooms'),L('هيكل المنزل وطوابقه','Floors and rooms')],['items','items',L('الأجهزة والموجودات','Devices & belongings'),L('الضمان والصيانة وQR','Warranty, service, QR')],['garden','garden',L('الزراعة والري','Garden & irrigation'),L('النباتات ومناطق الري','Plants and zones')],['stock','stock',L('المخزون وقطع الغيار','Stock & spare parts'),L('الكميات وقائمة المشتريات','Quantities & shopping')],['safety','safety',L('الأمن والسلامة','Safety'),L('المحابس والقواطع والطفايات','Valves, breakers, extinguishers')]]],
  [L('التخطيط','Planning'),[['cal','cal',L('التقويم','Calendar'),L('كل المواعيد في مكان واحد','All dates in one place')],['reports','reports',L('التقارير','Reports'),L('رسوم بيانية وتصدير','Charts and export')]]],
  [L('الأدوات','Tools'),[['ai','ai',L('المساعد الذكي','AI assistant'),L('اسأل عن بيتك','Ask about your home')],['#scan','cam',L('مسح رمز QR','Scan QR'),L('افتح بطاقة الجهاز','Open a device card')],['#inbox','msg',L('تسجيل من رسالة','From a message'),L('واتساب أو رسالة بنك','WhatsApp or bank SMS')]]],
  [L('النظام','System'),[['settings','gear',L('الإعدادات والصلاحيات','Settings & permissions'),L('الأفراد والأدوار والقوائم','Members, roles, lists')],['homes','homes',L('كل الأماكن','All places'),L('التنقل والمتابعة','Switch and track')],...(can('admin')?[['audit','audit',L('سجل العمليات','Activity log'),L('من غيّر ماذا ومتى','Who changed what')],['archive','archive',L('الأرشيف','Archive'),L('الاستعادة','Restore')]]:[])]]];
  return `<div class="hd"><h1>${L('المزيد','More')}</h1></div>${G.map(([g,items])=>`<section class="sec"><h2>${esc(g)}</h2><div class="menu-list">${items.map(([k,i,l,d])=>k[0]==='#'?`<button class="mi" data-a="${k.slice(1)}">${ico(i)}<div><b>${esc(l)}</b><small>${esc(d)}</small></div>${ico('chev')}</button>`:`<a class="mi" href="#${k}">${ico(i)}<div><b>${esc(l)}</b><small>${esc(d)}</small></div>${ico('chev')}</a>`).join('')}</div></section>`).join('')}`};
V.today=()=>V.works();
