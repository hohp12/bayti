/* ================= v2 الأعمال: hub, done / not done / postpone / cancel, job fees & wallets, smart capture ================= */
const recs=k=>inH('records').filter(r=>r.kind===k);
const isAppr=()=>can('exp_approve')||can('admin')||me()?.roleId==='super';

/* ---------- hub ---------- */
ui.wf=ui.wf||'all';
V.works=()=>{const m=me(),td=todayS(),mine=ui.wf==='me';
  const T=inH('tasks').filter(t=>!t.paused&&!t.doneOnce&&t.due&&scopeOK(t.secId)&&(!mine||t.who===m?.id));
  const I=inH('issues').filter(i=>isOpen(i)&&scopeOK(i.secId)&&(!mine||i.who===m?.id||i.reportedBy===m?.id));
  const urgent=I.filter(i=>i.priority==='urgent'),late=T.filter(t=>t.due<td).sort((a,b)=>a.due.localeCompare(b.due)),today=T.filter(t=>t.due===td),
    soon=T.filter(t=>t.due>td&&t.due<=addDays(td,7)).sort((a,b)=>a.due.localeCompare(b.due)),noOwner=[...I.filter(i=>!i.who&&!i.tech),...T.filter(t=>!t.who)],issues=I.filter(i=>i.priority!=='urgent');
  const appr=approvalsHTML();
  const qa=[['capture','mic',L('بلاغ بالصوت','Voice report'),'pri'],['newIssue','issues',L('بلاغ عطل','Report issue')],['newTask','tasks',L('عمل جديد','New job')],['newExp','money',L('مصروف','Expense')],['scanInvoice','invoice',L('تصوير فاتورة','Scan invoice')],['shopList','stock',L('مقاضي البيت','Shopping')]];
  const grp=(t,list,fn,cls='')=>list.length?`<section class="sec ${cls}"><h2>${esc(t)} <span class="n">${N(list.length)}</span></h2><div class="list">${list.slice(0,30).map(fn).join('')}</div></section>`:'';
  return `<div class="hd"><h1>${L('الأعمال','Works')}</h1><div class="seg mini">${[['all',L('الكل','All')],['me',L('لي','Mine')]].map(([k,l])=>`<button data-a="wf" data-id="${k}" class="${ui.wf===k?'on':''}">${l}</button>`).join('')}</div></div>
  ${can('issue_new')||can('task_add')||can('exp_add')?`<div class="qgrid">${qa.filter(q=>q[0]!=='newTask'||can('task_add')).filter(q=>!['newExp','scanInvoice'].includes(q[0])||can('exp_add')).map(([a,i,l,c])=>`<button class="qb ${c||''}" data-a="${a}">${ico(i)}<span>${esc(l)}</span></button>`).join('')}</div>`:''}
  <div class="wsum"><a href="#issues"><b class="${urgent.length?'r':''}">${N(urgent.length)}</b><span>${L('عاجل','Urgent')}</span></a><a href="#tasks"><b class="${late.length?'r':''}">${N(late.length)}</b><span>${L('متأخر','Overdue')}</span></a><a href="#tasks"><b>${N(today.length)}</b><span>${L('اليوم','Today')}</span></a><a href="#issues"><b>${N(I.length)}</b><span>${L('بلاغ مفتوح','Open issues')}</span></a></div>
  ${appr}
  ${grp(L('العاجل','Urgent'),urgent,issRow,'urg')}
  ${grp(L('المتأخر','Overdue'),late,taskRow)}
  ${grp(L('مطلوب اليوم','Due today'),today,taskRow)}
  ${grp(L('البلاغات المفتوحة','Open issues'),issues,issRow)}
  ${grp(L('بلا مسؤول','Unassigned'),noOwner,x=>x.title?issRow(x):taskRow(x))}
  ${grp(L('خلال ٧ أيام','Next 7 days'),soon,taskRow)}
  ${!urgent.length&&!late.length&&!today.length&&!I.length?empty(L('لا أعمال معلّقة 👌','Nothing pending 👌')):''}
  <div class="btns" style="margin-top:14px"><a class="btn ghost sm" href="#tasks">${L('كل الأعمال الدورية','All recurring jobs')}</a><a class="btn ghost sm" href="#issues">${L('كل البلاغات','All issues')}</a><a class="btn ghost sm" href="#cal">${L('التقويم','Calendar')}</a></div>`};
A.wf=k=>{ui.wf=k;draw()};
function approvalsHTML(){const out=[];const m=me();
  if(can('admin')||m?.roleId==='super'){S.sections.filter(s=>s.homeId===H().id&&s.pending&&!s.archived).forEach(s=>out.push(`<div class="row"><div class="t"><b>${L('طلب إضافة قسم','Section request')}: ${esc(s.name)}</b><small>${esc(who(s.reqBy))}</small></div><div class="e">${btn('✓','secOk',s.id,'sm ok')}${btn('✗','secNo',s.id,'sm ghost')}</div></div>`));
    S.members.filter(x=>x.homeId===H().id&&x.pending&&!x.archived).forEach(x=>out.push(`<div class="row"><div class="t"><b>${L('طلب انضمام','Join request')}: ${esc(x.name)}</b><small>${esc(x.phone||'')}</small></div><div class="e">${btn('✓','joinOk',x.id,'sm ok')}${btn('✗','joinNo',x.id,'sm ghost')}</div></div>`))}
  if(can('issue_close')||can('admin'))inH('issues').filter(i=>i.review&&isOpen(i)).forEach(i=>out.push(`<div class="row"><div class="t"><b>${L('تسجيل بانتظار الموافقة','Needs approval')}: ${esc(i.title)}</b><small>${esc(who(i.reportedBy))}${i.src?' · '+esc(i.src):''}</small></div><div class="e">${btn('✓','revOk','issues:'+i.id,'sm ok')}${btn('✗','revNo','issues:'+i.id,'sm ghost')}</div></div>`));
  if(can('task_add'))inH('tasks').filter(t=>t.review).forEach(t=>out.push(`<div class="row"><div class="t"><b>${L('عمل بانتظار الموافقة','Job needs approval')}: ${esc(t.name)}</b><small>${esc(who(t.createdByM))}</small></div><div class="e">${btn('✓','revOk','tasks:'+t.id,'sm ok')}${btn('✗','revNo','tasks:'+t.id,'sm ghost')}</div></div>`));
  if(can('issue_close'))inH('issues').filter(i=>i.status==='fixed'&&i.fixedBy!==m?.id).forEach(i=>out.push(issRow(i)));
  if(can('exp_approve'))inH('expenses').filter(e=>e.status==='pending').forEach(e=>out.push(`<div class="row"><div class="t"><b>${L('اعتماد مصروف','Approve expense')}: ${esc(e.title)}</b><small>${esc(money(e.amount))} · ${esc(who(e.payer))}</small></div><div class="e">${btn('✓','expOk',e.id,'sm ok')}${btn('✗','expNo',e.id,'sm ghost')}</div></div>`));
  if(isAppr())recs('wallet').filter(w=>w.status==='pending').forEach(w=>out.push(`<div class="row"><div class="t"><b>${L('سداد مستحق','Pay for job')}: ${esc(money(w.amount))} ${L('لـ','to')} ${esc(who(w.who))}</b><small>${esc(w.refName||'')}</small></div><div class="e">${btn('✓ '+L('تم السداد','Paid'),'wOk',w.id,'sm ok')}${btn('✗','wNo',w.id,'sm ghost')}</div></div>`));
  return out.length?`<section class="sec appr"><h2>${L('بانتظار موافقتك','Waiting for you')} <span class="n">${N(out.length)}</span></h2><div class="list">${out.join('')}</div></section>`:''}
A.revOk=k=>{const [c,id]=k.split(':');upd(c,id,{review:false},'موافقة على تسجيل');const o=byId(c,id);notify([o.reportedBy||o.createdByM],L('تمت الموافقة على: ','Approved: ')+(o.title||o.name),(c==='issues'?'issue-':'task-')+id,'approval')};
A.revNo=k=>{const [c,id]=k.split(':');openForm({title:L('رفض التسجيل','Reject'),fields:[{k:'r',label:L('السبب','Reason'),req:1}],onSave:v=>{const o=byId(c,id);upd(c,id,{archived:true,review:false,archReason:v.r,...(c==='issues'?{status:'cancelled'}:{})},'رفض تسجيل');notify([o.reportedBy||o.createdByM],L('رُفض: ','Rejected: ')+(o.title||o.name)+' — '+v.r,'works','approval')}})};

/* ---------- task outcomes: ✓ done · ✗ not done · postpone · cancel (reasons required) ---------- */
A.tDone=id=>{const t=byId('tasks',id);openForm({title:'✓ '+L('تم تنفيذ','Done: ')+' «'+t.name+'»',fields:[...(t.checklist||[]).map((c,i)=>({k:'c'+i,label:c,type:'check'})),{k:'date',label:L('تاريخ التنفيذ','Date done'),type:'date',req:1},{k:'notes',label:L('ملاحظات','Notes'),type:'textarea',mic:1},{k:'photos',label:L('صور الإنجاز','Photos')+(t.proof?L(' (إلزامي)',' (required)'):''),type:'photos'}],data:{date:todayS()},submit:L('تأكيد التنفيذ','Confirm'),
  onSave:v=>{const miss=(t.checklist||[]).filter((c,i)=>!v['c'+i]);if(miss.length){toast(L('أكمل البند: ','Complete: ')+miss[0]);return false}if(t.proof&&!v.photos.length){toast(L('صور الإثبات إلزامية','Photos are required'));return false}
   const doneAt=v.date===todayS()?new Date().toISOString():v.date+'T12:00:00';const nd=nextAfterDone(t,v.date);const hist=[...(t.history||[]),{due:t.due,doneAt,by:me()?.id,notes:v.notes,photos:v.photos,res:'done'}];
   if(nd)upd('tasks',id,{history:hist,due:nd},'تنفيذ مهمة');else upd('tasks',id,{history:hist,doneOnce:true,paused:true},'تنفيذ مهمة');
   if(t.fee&&me())creditJob(me().id,t.fee,'task',t.id,t.name);
   notify(withPerm('task_add'),'✓ '+who(me()?.id)+': '+t.name,'task-'+id,'task');toast(nd?L('تم. الموعد التالي: ','Done. Next: ')+fd(nd):L('تم ✓','Done ✓'))}})};
A.tFail=id=>{const t=byId('tasks',id);openForm({title:'✗ '+L('لم يُنجز','Not done')+': '+t.name,fields:[{k:'r',label:L('السبب','Reason'),type:'textarea',req:1,mic:1}],onSave:v=>{
  upd('tasks',id,{history:[...(t.history||[]),{due:t.due,doneAt:new Date().toISOString(),by:me()?.id,res:'fail',reason:v.r,skipped:true}]},'لم يُنجز');notify(withPerm('task_add'),'✗ '+L('لم يُنجز','Not done')+' «'+t.name+'»: '+v.r,'task-'+id,'task')}})};
A.tPostpone=id=>{const t=byId('tasks',id);openForm({title:L('تأجيل','Postpone')+': '+t.name,fields:[{k:'d',label:L('الموعد الجديد','New date'),type:'date',req:1},{k:'r',label:L('السبب','Reason'),req:1,mic:1}],data:{d:addDays(todayS(),1)},onSave:v=>{
  upd('tasks',id,{due:v.d,history:[...(t.history||[]),{due:t.due,doneAt:new Date().toISOString(),by:me()?.id,res:'postpone',reason:v.r+' → '+v.d,skipped:true}]},'تأجيل');notify(withPerm('task_add'),L('تأجيل','Postponed')+' «'+t.name+'» → '+fd(v.d)+': '+v.r,'task-'+id,'task')}})};
A.tCancel=id=>{const t=byId('tasks',id);openForm({title:L('إلغاء','Cancel')+': '+t.name,fields:[{k:'scope',label:L('ماذا تلغي؟','Cancel what?'),type:'select',options:t.freq==='o'?[['all',L('إلغاء العمل','Cancel the job')]]:[['once',L('هذا الموعد فقط','This time only')],['all',L('إيقاف العمل نهائياً','Stop the job for good')]]},{k:'r',label:L('السبب','Reason'),req:1}],onSave:v=>{
  const h=[...(t.history||[]),{due:t.due,doneAt:new Date().toISOString(),by:me()?.id,res:'cancel',reason:v.r,skipped:true}];
  if(v.scope==='once'){const nd=step(t,t.due);upd('tasks',id,{history:h,due:nd},'إلغاء موعد')}else upd('tasks',id,{history:h,paused:true,cancelled:true,archived:t.freq==='o',archReason:v.r},'إلغاء عمل');
  notify(withPerm('task_add'),L('إلغاء','Cancelled')+' «'+t.name+'»: '+v.r,'task-'+id,'task')}})};
/* issue outcomes */
A.iFail=id=>openForm({title:'✗ '+L('لم يُصلح','Not fixed'),fields:[{k:'r',label:L('السبب','Reason'),type:'textarea',req:1,mic:1}],onSave:v=>{const i=byId('issues',id);ilog(i,'✗ لم يُصلح: '+v.r,{status:'wait'});notify([...withPerm('issue_assign'),i.reportedBy],'✗ «'+i.title+'»: '+v.r,'issue-'+id,'issue')}});
A.iPostpone=id=>openForm({title:L('تأجيل الإصلاح','Postpone repair'),fields:[{k:'d',label:L('الموعد الجديد','New date'),type:'datetime-local',req:1},{k:'r',label:L('السبب','Reason'),req:1}],onSave:v=>{const i=byId('issues',id);ilog(i,'تأجيل إلى '+fdt(v.d)+': '+v.r,{visit:v.d,status:i.status==='new'?'assigned':i.status});notify([...withPerm('issue_assign'),i.reportedBy],L('تأجيل','Postponed')+' «'+i.title+'» → '+fdt(v.d),'issue-'+id,'issue')}});

/* ---------- job fees → wallet (supervisor confirms payment ✓ or ✗ with reason) ---------- */
function creditJob(whoId,amount,refType,refId,refName){if(!amount||!whoId)return;save('records',{kind:'wallet',who:whoId,amount,type:'job',status:'pending',refType,ref:refId,refName,at:new Date().toISOString()},'مبلغ عمل');
  notify(withPerm('exp_approve').concat(admins()),L('سداد ','Pay ')+money(amount)+L(' لـ ',' to ')+who(whoId)+' — '+refName,'works','approval')}
A.wOk=id=>{const w=byId('records',id);upd('records',id,{status:'approved',paidBy:me()?.id,paidAt:new Date().toISOString()},'تأكيد سداد');notify([w.who],L('أُضيف ','Added ')+money(w.amount)+L(' إلى محفظتك — ',' to your wallet — ')+w.refName,'wallet-'+w.who,'approval')};
A.wNo=id=>openForm({title:L('رفض السداد','Reject payment'),fields:[{k:'r',label:L('السبب','Reason'),req:1}],onSave:v=>{const w=byId('records',id);upd('records',id,{status:'rejected',reason:v.r},'رفض سداد');notify([w.who],L('لم يُعتمد مبلغ «','Not approved «')+w.refName+'»: '+v.r,'wallet-'+w.who,'approval')}});
const walletOf=mid=>{const e=recs('wallet').filter(w=>w.who===mid);return{bal:e.filter(w=>w.status==='approved').reduce((a,w)=>a+(w.amount||0),0),pend:e.filter(w=>w.status==='pending').reduce((a,w)=>a+(w.amount||0),0),list:e.sort((a,b)=>(b.at||'').localeCompare(a.at||''))}};
V.wallet=mid=>{const m=byId('members',mid)||me();if(!m)return empty('—');const w=walletOf(m.id);const canSee=isAppr()||m.id===me()?.id;if(!canSee)return empty(L('لا تملك صلاحية','No access'));
  const TY={job:L('عمل','Job'),payout:L('صرف','Paid out'),bonus:L('مكافأة','Bonus'),deduct:L('خصم','Deduction')};
  return `<div class="hd"><h1>${L('محفظة','Wallet')}: ${esc(m.name)}</h1></div><div class="card wal"><span>${L('الرصيد المستحق','Balance owed')}</span><b>${esc(money(w.bal))}</b>${w.pend?`<small>${L('بانتظار التأكيد','Pending')}: ${esc(money(w.pend))}</small>`:''}</div>
  ${isAppr()?`<div class="btns" style="margin:12px 0">${btn(L('صرف مبلغ','Pay out'),'wPay',m.id)}${btn(L('مكافأة','Bonus'),'wAdj',m.id+'|bonus','ghost')}${btn(L('خصم','Deduct'),'wAdj',m.id+'|deduct','ghost')}${btn(L('تصدير','Export'),'exp',`wallet|${m.id}`,'ghost')}</div>`:''}
  ${sec(L('الحركات','Transactions'),w.list.length,`<div class="list">${w.list.map(x=>`<div class="row"><div class="t"><b>${esc(TY[x.type]||'')}${x.refName?' · '+esc(x.refName):''}</b><small>${esc(fdt(x.at))}${x.reason?' · '+esc(x.reason):''}</small></div><div class="e"><b class="${x.amount<0?'neg':''}" style="white-space:nowrap">${esc(money(x.amount))}</b>${x.status==='pending'?chip(L('بانتظار','Pending'),'o'):x.status==='rejected'?chip(L('مرفوض','Rejected'),'r'):chip('✓','g')}</div></div>`).join('')||empty(L('لا حركات','No transactions'))}</div>`)}`};
A.wPay=mid=>{const w=walletOf(mid);openForm({title:L('صرف مبلغ لـ ','Pay out to ')+who(mid),fields:[{k:'a',label:L('المبلغ','Amount'),type:'money',req:1},{k:'n',label:L('ملاحظة','Note')}],data:{a:w.bal>0?w.bal:0},onSave:v=>{save('records',{kind:'wallet',who:mid,amount:-Math.abs(v.a),type:'payout',status:'approved',refName:v.n||L('صرف','Payout'),at:new Date().toISOString()},'صرف من المحفظة');notify([mid],L('استلمت ','You received ')+money(v.a),'wallet-'+mid,'approval')}})};
A.wAdj=k=>{const [mid,t]=k.split('|');openForm({title:(t==='bonus'?L('مكافأة لـ ','Bonus for '):L('خصم من ','Deduct from '))+who(mid),fields:[{k:'a',label:L('المبلغ','Amount'),type:'money',req:1},{k:'n',label:L('السبب','Reason'),req:1}],onSave:v=>{save('records',{kind:'wallet',who:mid,amount:t==='bonus'?Math.abs(v.a):-Math.abs(v.a),type:t,status:'approved',refName:v.n,at:new Date().toISOString()},t==='bonus'?'مكافأة':'خصم');notify([mid],(t==='bonus'?'＋':'－')+money(v.a)+' · '+v.n,'wallet-'+mid,'approval')}})};

/* ---------- jobs: more kinds, one-time jobs, fee, templates (car, shopping…) ---------- */
const _taskFields=taskFields;
taskFields=()=>{const f=_taskFields().filter(Boolean);const k=f.findIndex(x=>x.k==='kind');if(k>=0)f[k]={...f[k],options:Object.entries(KIND)};const q=f.findIndex(x=>x.k==='freq');if(q>=0)f[q]={...f[q],options:[['o',L('مرة واحدة','Once')],['d',L('يومي','Daily')],['w',L('أسبوعي','Weekly')],['m',L('شهري','Monthly')],['y',L('سنوي','Yearly')]]};
  if(isAppr())f.splice(q+1,0,{k:'fee',label:L('مبلغ العمل لمن ينفذه (اختياري)','Pay for whoever does it (optional)'),type:'money',half:1,hint:L('يُضاف لمحفظته بعد تأكيدك','Added to their wallet after you confirm')});return f};
TASK_TPL.push(['شراء مقاضي البيت','w',1,'buy'],['غسيل السيارة','w',2,'car'],['تغيير زيت السيارة','m',4,'car'],['فحص إطارات السيارة','m',1,'car'],['تجديد ملكية السيارة','y',1,'car'],['تجديد تأمين السيارة','y',1,'car'],['دفع فاتورة الإنترنت','m',1,'money'],['سقي النباتات الداخلية','w',1,'garden'],['تنظيف المطبخ العميق','m',1,'clean']);
A.newJob=()=>A.newTask('',{freq:'o',kind:'other'});
A.shopList=()=>{const t=inH('tasks').find(x=>x.kind==='buy'&&!x.paused&&!x.doneOnce);if(t){location.hash='task-'+t.id;return}A.newTask('',{name:L('شراء مقاضي البيت','Household shopping'),kind:'buy',freq:'o',checklist:[]})};

/* ---------- smart capture: speak or type one sentence → classified and saved ---------- */
A.capture=(pre)=>{modal(L('سجّل بكلمتين','Just say it'),`<div class="cap"><button class="micbig" id="capMic" type="button" aria-label="mic">${ico('mic')}</button><div id="capState" class="note">${L('اضغط وتكلم: «عندي مشكلة… في …»','Tap and speak: “there’s a problem with … in …”')}</div>
  <textarea id="capTxt" placeholder="${L('أو اكتب: المكيف في المجلس ما يبرد من أمس','or type: the majlis AC stopped cooling')}">${esc(typeof pre==='string'?pre:'')}</textarea>
  <label class="ck"><input type="checkbox" id="capRev" ${can('issue_assign')?'':'checked'}> ${L('أرسله للموافقة قبل اعتماده','Send for approval first')}</label>
  <button class="btn" id="capGo" type="button">${L('تسجيل ذكي','Smart save')}</button><div id="capOut"></div></div>`);
  let audio=null;const st=$('#capState'),mic=$('#capMic');
  mic.onclick=async()=>{if(REC){mic.classList.remove('on');st.textContent=L('جاري المعالجة…','Processing…');try{audio=await recStop();st.textContent=L('✓ تم التسجيل. اضغط «تسجيل ذكي»','✓ Recorded. Press “Smart save”');if(aiReady())go()}catch(e){st.textContent=aiErr(e)}return}
    if(DICT&&!aiReady()){micEl=$('#capTxt');mic.classList.add('on');DICT.start().catch(()=>{});st.textContent=L('أتكلم… اضغط مرة ثانية للإيقاف','Listening… tap again to stop');mic.onclick=()=>{stopMic();mic.classList.remove('on');st.textContent=''};return}
    if(!aiReady()){st.textContent=L('التسجيل الصوتي يحتاج تفعيل الذكاء الاصطناعي (مجاني). اكتب المشكلة بدلاً منه.','Voice needs AI (free) turned on. Type it instead.');return}
    try{await recStart();mic.classList.add('on');st.textContent=L('🔴 أسجّل… تكلم ثم اضغط للإيقاف','🔴 Recording… tap to stop')}catch(e){st.textContent=aiErr(e)}};
  const go=async()=>{const txt=$('#capTxt').value.trim();if(!txt&&!audio){toast(L('تكلم أو اكتب أولاً','Speak or type first'));return}const b=$('#capGo');b.disabled=true;$('#capOut').innerHTML=`<p class="note">${L('أفهم وأصنّف…','Understanding…')}</p>`;
    try{const r=await smartParse(txt,audio);const o=await createFromParse(r,$('#capRev').checked,L('تسجيل ذكي','Smart capture'));$('#capOut').innerHTML=o}catch(e){$('#capOut').innerHTML=`<p class="banner">${esc(aiErr(e))}</p>`}b.disabled=false};
  $('#capGo').onclick=go};
async function smartParse(text,audio){const secs=inH('sections').map(s=>s.name),items=inH('items').map(i=>i.name),ppl=inH('members').map(m=>m.name);
  if(aiReady()){const r=await aiJSONv2(`أنت مساعد تطبيق إدارة منزل. ${audio?'استمع للتسجيل الصوتي (عربي أو إنجليزي) وافهمه.':'افهم النص التالي.'}
حوّله إلى عنصر واحد بصيغة JSON بالحقول:
type: "issue" لعطل أو مشكلة، "task" لعمل مطلوب (تنظيف، غسيل سيارة، تغيير زيت…)، "buy" لشراء احتياجات، "expense" لمبلغ صُرف.
title: عنوان عربي قصير وواضح. details: التفاصيل المفيدة. transcript: النص كما قيل.
priority: urgent|high|mid|low (urgent للخطر: تسرب ماء أو غاز، كهرباء، حريق، أمن).
section: أقرب اسم من هذه الأقسام أو "": ${JSON.stringify(secs)}
item: أقرب اسم من هذه الأجهزة أو "": ${JSON.stringify(items)}
assignee: اسم الشخص إن ذُكر من: ${JSON.stringify(ppl)} أو "".
amount: رقم المبلغ إن وُجد وإلا null. due: تاريخ YYYY-MM-DD إن ذُكر (اليوم ${todayS()}) وإلا "".
list: لعناصر الشراء مصفوفة نصوص.
${text?'النص: '+text:''}`,{audio,max:900});return r}
  /* without AI: simple rules */
  const t=text;const amt=toLat(t).match(/(\d+(?:\.\d+)?)\s*(ر\.?\s?ع|ريال|omr|ro\b|بيسة)/i);const type=amt?'expense':/اشتر|شراء|نشتري|ناقص|خلص/.test(t)?'buy':/غسيل|نظف|تنظيف|غير زيت|تبديل زيت|موعد|ودّ|وصل/.test(t)&&!/خراب|عطل|ما يشتغل|لا يعمل|تسرب|مكسور/.test(t)?'task':'issue';
  const pri=/تسرب|غاز|حريق|دخان|شرار|كهرب|ماس|خطر|عاجل/.test(t)?'urgent':/ما يشتغل|لا يعمل|خربان|عطلان/.test(t)?'high':'mid';
  const sec=secs.find(s=>t.includes(s.replace(/^ال/,'')))||'',it=items.find(s=>t.includes(s.split(' ')[0].replace(/^ال/,'')))||'';
  return{type,title:t.split(/[.\n،]/)[0].slice(0,60),details:t,priority:pri,section:sec,item:it,amount:amt?+amt[1]:null,list:type==='buy'?t.replace(/.*?(اشتر[يى]?|شراء|نشتري)/,'').split(/[،,و\n]+/).map(x=>x.trim()).filter(Boolean):[]}}
async function createFromParse(r,review,src){const sec=inH('sections').find(s=>s.name===r.section)||inH('sections').find(s=>r.section&&s.name.includes(r.section)),it=inH('items').find(i=>i.name===r.item);
  const who0=inH('members').find(m=>r.assignee&&m.name===r.assignee);const m=me();let o,href,kindL;
  if(r.type==='expense'&&can('exp_add')){o=save('expenses',{title:r.title,amount:toMinor(r.amount||0),date:/^\d{4}-\d\d-\d\d$/.test(r.due||'')?r.due:todayS(),cat:'other',payer:m?.id,method:'cash',secId:sec?.id||'',itemId:it?.id||'',notes:r.details,status:review?'pending':'approved',src},'مصروف ذكي');href='money';kindL=L('مصروف','Expense')}
  else if((r.type==='task'||r.type==='buy')&&(can('task_add')||can('issue_new'))){o=save('tasks',{name:r.title,kind:r.type==='buy'?'buy':'other',freq:'o',every:1,start:todayS(),due:/^\d{4}-\d\d-\d\d$/.test(r.due||'')?r.due:todayS(),base:'actual',remind:0,who:who0?.id||'',secId:sec?.id||'',itemId:it?.id||'',desc:r.details,checklist:Array.isArray(r.list)?r.list.slice(0,30):[],history:[],review:review||!can('task_add'),createdByM:m?.id,src},'عمل ذكي');href='task-'+o.id;kindL=r.type==='buy'?L('قائمة شراء','Shopping list'):L('عمل','Job')}
  else{o=save('issues',{title:r.title,notes:[r.details,r.transcript&&r.transcript!==r.details?'«'+r.transcript+'»':''].filter(Boolean).join('\n'),priority:PRI[r.priority]?r.priority:'mid',secId:sec?.id||it?.secId||'',itemId:it?.id||'',status:who0?'assigned':'new',who:who0?.id||'',side:'internal',reportedBy:m?.id,comments:[],log:[{at:new Date().toISOString(),by:m?.id,text:'تم التسجيل ('+src+')'}],review,src},'بلاغ ذكي');href='issue-'+o.id;kindL=L('بلاغ','Issue');
    notify(review?withPerm('issue_close').concat(admins()):[...withPerm('issue_assign'),who0?.id],(o.priority==='urgent'?'⚠ ':'')+L('بلاغ: ','Issue: ')+o.title,href,'issue')}
  draw();return `<div class="card ok-card"><b>✓ ${L('سُجّل','Saved as')} ${esc(kindL)}${review?' · '+L('بانتظار الموافقة','awaiting approval'):''}</b><div>${esc(o.title||o.name)}</div><small class="note">${[sec?.name,it?.name,o.priority?PRI[o.priority][0]:''].filter(Boolean).map(esc).join(' · ')}</small><div class="btns" style="margin-top:8px"><a class="btn sm" href="#${esc(href)}" data-a="close">${L('فتح','Open')}</a>${btn(L('تراجع','Undo'),'undoCap',(href==='money'?'expenses':o.name?'tasks':'issues')+':'+o.id,'sm ghost')}</div></div>`}
A.undoCap=k=>{const [c,id]=k.split(':');upd(c,id,{archived:true,archReason:'تراجع'},'تراجع');closeModal();toast(L('تم التراجع','Undone'))};

/* ---------- buttons on the job and issue pages ---------- */
HOOKS.push((view,id)=>{if(view==='task'){const t=byId('tasks',id);const box=$('#main .btns');if(!t||!box)return;const m=me();const canDo=can('task_do')&&(t.who===m?.id||!t.who||can('task_add'));
    box.querySelectorAll('[data-a=tDone],[data-a=tSkip]').forEach(b=>b.remove());
    if(canDo&&!t.doneOnce&&!t.paused)box.insertAdjacentHTML('afterbegin',btn('✓ '+L('تم','Done'),'tDone',id,'ok')+btn('✗ '+L('لم يُنجز','Not done'),'tFail',id,'bad')+btn(L('تأجيل','Postpone'),'tPostpone',id,'ghost')+btn(L('إلغاء','Cancel'),'tCancel',id,'ghost'));
    if(t.fee)box.insertAdjacentHTML('beforebegin',`<div class="banner fee">${L('مبلغ هذا العمل','Pay for this job')}: <b>${esc(money(t.fee))}</b> — ${L('يُضاف لمحفظة المنفذ بعد تأكيد المشرف','added to the doer’s wallet after confirmation')}</div>`)}
  if(view==='issue'){const i=byId('issues',id);const box=$('#main .btns');if(!i||!box||!isOpen(i))return;const mine=i.who===me()?.id||can('issue_assign');
    if(mine&&i.status!=='fixed'){const f=box.querySelector('[data-a=iFixed]');if(f){f.textContent='✓ '+L('تم الإصلاح','Fixed');f.insertAdjacentHTML('afterend',btn('✗ '+L('لم يُصلح','Not fixed'),'iFail',id,'bad')+btn(L('تأجيل','Postpone'),'iPostpone',id,'ghost'))}}
    if(i.review)box.insertAdjacentHTML('beforebegin',`<div class="banner">${L('هذا التسجيل بانتظار موافقة المدير','This report is waiting for approval')}${can('issue_close')?' '+btn('✓','revOk','issues:'+id,'sm ok'):''}</div>`);
    if(isAppr()&&!i.fee)box.insertAdjacentHTML('beforeend',btn(L('＋ مبلغ للعمل','＋ Job pay'),'iFee',id,'ghost'));if(i.fee)box.insertAdjacentHTML('beforebegin',`<div class="banner fee">${L('مبلغ الإصلاح لمن ينفذه','Pay for the repair')}: <b>${esc(money(i.fee))}</b></div>`)}});
A.iFee=id=>openForm({title:L('مبلغ العمل','Job pay'),fields:[{k:'f',label:L('المبلغ لمن يصلحه من أفراد المنزل','Amount for the household member who fixes it'),type:'money',req:1}],onSave:v=>{upd('issues',id,{fee:v.f},'مبلغ عمل')}});
