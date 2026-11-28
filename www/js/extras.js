/* ================= v2.1: read a floor plan with AI (optional) + "new version" notice with one-tap update ================= */

/* ---------- floor plan → sections + 3D (manual building still works as before) ---------- */
let PLANIMP=null;
A.planImport=()=>{if(!can('sec_add')){toast(L('إضافة الأقسام للمدير فقط','Only managers can add sections'));return}
  if(!aiReady()){modal(L('قراءة مخطط البيت','Read a floor plan'),`<div class="fm"><p>${L('هذه الميزة تحتاج تفعيل الذكاء الاصطناعي المجاني (Gemini) من الإعدادات.','This needs the free AI (Gemini) turned on in Settings.')}</p><div class="btns">${btn(L('إعداد الذكاء الاصطناعي','Set up AI'),'aiSetup')}</div></div>`);return}
  modal(L('قراءة مخطط البيت','Read a floor plan'),`<div class="fm"><p>${L('صوّر مخطط البيت الورقي، أو صورة مخطط من تطبيق مسح مثل Polycam أو magicplan. سأقرأ الغرف وأبعادها وأعرضها عليك لتعدّلها قبل الحفظ.','Photograph a paper floor plan, or a plan exported from a scanning app such as Polycam or magicplan. I will read rooms and sizes and show them to you before saving.')}</p>
  <p class="note">${L('للدقة: يُفضّل أن تظهر الأبعاد مكتوبة على المخطط. هذه الميزة اختيارية، وتقدر دائماً تضيف الأقسام يدوياً.','Tip: plans with written dimensions read best. This is optional; you can always add sections by hand.')}</p>
  <div class="btns"><button class="btn" type="button" id="piCam">📷 ${L('تصوير المخطط','Photograph plan')}</button><button class="btn ghost" type="button" id="piFile">${L('اختيار صورة','Choose image')}</button></div><div id="piOut"></div></div>`);
  const pick=cap=>{const inp=document.createElement('input');inp.type='file';inp.accept='image/*';if(cap)inp.setAttribute('capture','environment');inp.onchange=()=>inp.files[0]&&readPlan(inp.files[0]);inp.click()};
  $('#piCam').onclick=()=>pick(true);$('#piFile').onclick=()=>pick(false)};
async function readPlan(f){const out=$('#piOut');if(out)out.innerHTML=`<p class="note">${L('أقرأ المخطط… قد يأخذ نصف دقيقة','Reading the plan… this can take half a minute')}</p>`;
  try{const c=await shrink(f,2200);const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));
    const r=await aiJSONv2(`هذه صورة مخطط منزل (أرضي أو أكثر). استخرج الغرف بدقة. أجب بـ JSON فقط بالشكل:
{"floors":[{"name":"اسم الطابق بالعربي","rooms":[{"name":"اسم الغرفة بالعربي (مجلس، صالة، مطبخ، غرفة نوم ١، حمام، ممر، حوش…)","w":العرض بالمتر,"h":الطول بالمتر,"x":المسافة من يسار المخطط بالمتر,"y":المسافة من أعلى المخطط بالمتر,"kind":"room|corridor|outdoor","doors":[{"wall":"n|s|e|w","at":المسافة من بداية الجدار بالمتر,"w":العرض}],"windows":[{"wall":"n|s|e|w","at":0,"w":0}]}]}],"note":"ملاحظة قصيرة عن دقة القراءة"}
استخدم الأبعاد المكتوبة إن وُجدت (حوّل السنتيمتر والقدم إلى متر)، وإلا قدّرها بالنسبة لبعضها بحيث تكون منطقية لبيت (غرفة النوم ~٤×٤ م). x و y لأعلى يسار كل غرفة. لا تكرر الغرف.`,{images:[blob],max:4096});
    const fl=(r.floors||[]).filter(x=>x&&Array.isArray(x.rooms)&&x.rooms.length);if(!fl.length)throw{message:L('لم أتعرف على غرف في الصورة، جرّب صورة أوضح','No rooms found, try a clearer image')};
    PLANIMP={floors:fl.map(x=>({name:String(x.name||L('الطابق الأرضي','Ground floor')).slice(0,40),rooms:x.rooms.map(rm=>({on:true,name:String(rm.name||L('غرفة','Room')).slice(0,40),w:Math.max(.8,+rm.w||4),h:Math.max(.8,+rm.h||4),x:Math.max(0,+rm.x||0),y:Math.max(0,+rm.y||0),kind:rm.kind||'room',doors:Array.isArray(rm.doors)?rm.doors:[],windows:Array.isArray(rm.windows)?rm.windows:[]}))})),note:r.note||''};
    showPlanPreview()}catch(e){if(out)out.innerHTML=`<p class="banner">${esc(aiErr(e))}</p>`}}
function showPlanPreview(){const tops=inH('sections').filter(s=>!s.parent);const r2=v=>Math.round(v*10)/10;
  modal(L('راجع الغرف قبل الحفظ','Check the rooms before saving'),`<form class="fm" id="pif">${PLANIMP.note?`<div class="ai">✦ ${esc(PLANIMP.note)}</div>`:''}
  ${PLANIMP.floors.map((f,fi)=>`<div class="card pi"><label class="f"><span>${L('يُضاف إلى','Add to')}</span><select id="pf${fi}">${opts(tops.map(t=>[t.id,t.name]),'',L('— قسم رئيسي جديد: ','— new main section: ')+f.name)}</select></label>
   <input id="pn${fi}" value="${esc(f.name)}" aria-label="name" style="margin-top:6px">
   <table class="pit"><thead><tr><th></th><th>${L('الغرفة','Room')}</th><th>${L('عرض','W')}</th><th>${L('طول','L')}</th></tr></thead><tbody>${f.rooms.map((rm,ri)=>`<tr><td><input type="checkbox" id="pc${fi}_${ri}" ${rm.on?'checked':''}></td><td><input id="pr${fi}_${ri}" value="${esc(rm.name)}"></td><td><input id="pw${fi}_${ri}" inputmode="decimal" value="${r2(rm.w)}"></td><td><input id="ph${fi}_${ri}" inputmode="decimal" value="${r2(rm.h)}"></td></tr>`).join('')}</tbody></table></div>`).join('')}
  <label class="ck"><input type="checkbox" id="pipos" checked> ${L('استخدم ترتيب الغرف كما في المخطط','Keep the room layout from the plan')}</label>
  <div class="btns"><button class="btn" type="submit">${L('إنشاء الأقسام والمجسم','Create sections & 3D')}</button><button class="btn ghost" type="button" data-a="close">${L('إلغاء','Cancel')}</button></div></form>`);
  $('#pif').onsubmit=e=>{e.preventDefault();savePlanImport()}}
function savePlanImport(){const keepPos=$('#pipos').checked;let n=0;const tops=inH('sections').filter(s=>!s.parent);
  PLANIMP.floors.forEach((f,fi)=>{let fid=$('#pf'+fi).value;if(!fid){const nm=$('#pn'+fi).value.trim()||f.name;const ex=tops.find(t=>t.name===nm);fid=ex?ex.id:save('sections',{name:nm,parent:'',order:tops.length+fi},'قراءة مخطط').id}
    const kids=inH('sections').filter(s=>s.parent===fid);let order=kids.length;
    f.rooms.forEach((rm,ri)=>{if(!$('#pc'+fi+'_'+ri).checked)return;const name=$('#pr'+fi+'_'+ri).value.trim()||rm.name;const w=Math.max(.8,+normD($('#pw'+fi+'_'+ri).value)||rm.w),h=Math.max(.8,+normD($('#ph'+fi+'_'+ri).value)||rm.h);
      const o=[...rm.doors.map(d=>({t:'door',s:['n','s','e','w'].includes(d.wall)?d.wall:'s',a:Math.max(0,+d.at||0),w:Math.max(.6,+d.w||.9)})),...rm.windows.map(d=>({t:'window',s:['n','s','e','w'].includes(d.wall)?d.wall:'n',a:Math.max(0,+d.at||0),w:Math.max(.4,+d.w||1.2)}))];
      const plan=keepPos?{f:fid,x:rm.x,y:rm.y,w,h,o}:null;const dims=N(w,{maximumFractionDigits:1,useGrouping:false})+'×'+N(h,{maximumFractionDigits:1,useGrouping:false})+' م';
      const ex=kids.find(k=>k.name===name);if(ex)upd('sections',ex.id,{dims,plan:plan||ex.plan||null},'قراءة مخطط');else save('sections',{name,parent:fid,dims,plan,order:order++},'قراءة مخطط');n++})});
  PLANIMP=null;closeModal();ui.d3.floor='all';location.hash='home';toast(L('✓ أُضيفت ','✓ Added ')+N(n)+L(' غرفة إلى المجسم',' rooms to the model'))}
/* button on the home screen */
HOOKS.push(view=>{if(view!=='home'||!can('sec_add'))return;const qa=$('#main .btns.qa');if(qa&&!qa.querySelector('[data-a=planImport]'))qa.insertAdjacentHTML('afterbegin',btn('📐 '+L('قراءة مخطط','Read a plan'),'planImport','','ghost sm'));
  const he=$('#main .hero-empty');if(he&&!he.querySelector('[data-a=planImport]'))he.insertAdjacentHTML('beforeend',`<div style="margin-top:10px">${btn('📐 '+L('أو اقرأ مخطط البيت من صورة','or read your floor plan from a photo'),'planImport','','ghost')}</div>`)});

/* ---------- update notice ---------- */
let UPD=null;const UPDURL=()=>window.UPDATE_URL||(location.hostname.endsWith('github.io')?new URL('version.json',location.href).href:'');
async function checkUpdate(force){const url=UPDURL();if(!url)return null;const last=+lsGet('bayt-updchk')||0;if(!force&&Date.now()-last<3*3600e3&&UPD!==null)return UPD;lsSet('bayt-updchk',String(Date.now()));
  try{const [mine,remote]=await Promise.all([fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null),fetch(url+(url.includes('?')?'&':'?')+'t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null)]);
    const myB=+(mine&&mine.build)||0;UPD=remote&&+remote.build>myB?remote:false}catch(_){UPD=null}
  if(UPD)draw();return UPD}
const updHidden=()=>Date.now()-(+lsGet('bayt-updlater')||0)<20*3600e3;
A.updLater=()=>{lsSet('bayt-updlater',String(Date.now()));draw()};
A.updNow=async()=>{const u=UPD||await checkUpdate(true);
  if(NATIVE){if(!u||!u.apk){toast(L('لا يوجد تحديث','No update'));return}
    modal(L('تحديث التطبيق','Update the app'),`<div class="fm"><p>${L('سيُنزَّل ملف التحديث، ثم اضغط عليه من الإشعار واختر «تثبيت». بياناتك تبقى كما هي.','The update will download; tap it in the notification and choose “Install”. Your data stays.')}</p><div class="btns"><a class="btn" href="${esc(u.apk)}" target="_blank" rel="noopener" id="updGo">${L('تنزيل التحديث','Download update')}</a></div></div>`);
    $('#updGo').addEventListener('click',()=>setTimeout(closeModal,800));return}
  toast(L('جاري التحديث…','Updating…'));try{const reg=await navigator.serviceWorker?.getRegistration();if(reg)await reg.update();const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}catch(_){}
  setTimeout(()=>location.reload(),600)};
A.updCheck=async()=>{toast(L('جاري التحقق…','Checking…'));const u=await checkUpdate(true);if(u)A.updNow();else toast(u===false?L('✓ لديك أحدث نسخة','✓ You have the latest version'):L('تعذر التحقق الآن','Could not check now'))};
HOOKS.push(view=>{if(!UPD||updHidden()||!me())return;const m=$('#main');if(!m||m.querySelector('.updbar'))return;
  m.insertAdjacentHTML('afterbegin',`<div class="updbar"><b>⬆ ${L('نسخة جديدة متاحة','A new version is available')}${UPD.version?' ('+esc(UPD.version)+')':''}</b><span>${esc(UPD.notes||L('تحسينات وإضافات جديدة','Improvements and new features'))}</span><div class="btns">${btn(L('تحديث الآن','Update now'),'updNow','','sm')}${btn(L('لاحقاً','Later'),'updLater','','sm ghost')}</div></div>`)});
/* settings: version + check button; drawer item when an update exists */
HOOKS.push(view=>{if(view!=='settings')return;const dl=$('#main .kv');if(dl&&!$('#main [data-a=updCheck]'))dl.insertAdjacentHTML('afterend',`<div class="btns" style="margin-top:10px">${btn(L('التحقق من التحديثات','Check for updates'),'updCheck','','ghost sm')}</div>`)});
const _drawerItems=drawerItems;drawerItems=function(){const d=_drawerItems();if(UPD)d.unshift({i:'share',l:L('تحديث متاح — اضغط للتحديث','Update available — tap to update'),a:'updNow',cls:'upd'});return d};
setTimeout(()=>checkUpdate(false),4000);
if(NATIVE&&CAP.App)CAP.App.addListener('resume',()=>checkUpdate(false));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate(false)});
