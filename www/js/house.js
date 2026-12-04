V.sections=V.home;   /* the original section tree stays available */
/* ================= v2 house model: automatic layout from sections, 3D + 2D, dashboard ================= */
const AFTER={};let DRAG=null;
const floorOf=secId=>secPath(secId)[0]?.id;
const toLat=v=>String(v||'').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/٫/g,'.');
const RSZ=[[/مجلس|majlis/i,[6,5]],[/صال|معيش|living|lounge/i,[6,5]],[/مطبخ|kitchen/i,[4,3.6]],[/حمام|دورة|wc|bath|toilet/i,[2.6,2.2]],[/نوم|bed/i,[4.5,4]],[/مخزن|store/i,[3,2.5]],[/غسيل|laundry/i,[3,2.5]],[/مكتب|office|study/i,[3.5,3]],[/طعام|dining/i,[4.5,4]],[/خادم|عامل|maid/i,[3,3]],[/درج|سلم|stair/i,[2.6,4]],[/مدخل|entr/i,[3,2.6]],[/حديق|garden|حوش|yard/i,[10,7]],[/موقف|parking|كراج|garage/i,[6,5]],[/مسبح|pool/i,[8,4]],[/سطح|roof/i,[10,8]],[/خزان|tank/i,[2.2,2.2]],[/مضخ|pump/i,[2.5,2]],[/ممر|corridor|hall/i,[1.5,6]]];
const isOut=s=>/حديق|حوش|خارج|موقف|مسبح|سطح|بلكون|شرف|garden|yard|parking|pool|roof|outdoor|balcon/i.test(s.name);
const isRoof=s=>/سطح|roof/i.test(s.name);
const isCorr=s=>/ممر|corridor|hallway/i.test(s.name);
function sizeOf(s){const m=toLat(s.dims).match(/(\d+(?:\.\d+)?)\s*[x×*X]\s*(\d+(?:\.\d+)?)/);if(m)return[Math.max(.8,+m[1]),Math.max(.8,+m[2])];for(const [re,z] of RSZ)if(re.test(s.name))return z;return[4,4]}
const kidsOf=id=>inH('sections').filter(k=>k.parent===id).sort((a,b)=>(a.order||0)-(b.order||0));
function leavesOf(fid){const out=[];const walk=id=>{for(const k of kidsOf(id)){const kk=kidsOf(k.id);if(kk.length)walk(k.id);else out.push(k)}};walk(fid);return out}
/* lay out one floor: two rows of rooms facing an automatic corridor; outdoor areas below; manual positions win */
function layoutFloor(f){let rooms=leavesOf(f.id);if(!rooms.length)rooms=[f];const res=[];const C=1.5;
  const man=rooms.filter(r=>r.plan&&r.plan.f===f.id),auto=rooms.filter(r=>!(r.plan&&r.plan.f===f.id));
  man.forEach(r=>res.push({s:r,x:r.plan.x,y:r.plan.y,w:r.plan.w,h:r.plan.h,o:r.plan.o||[],out:isOut(r),man:1,corr:isCorr(r)?1:0}));
  const ind=auto.filter(r=>!isOut(r)&&!isCorr(r)),outd=auto.filter(r=>isOut(r)),corr=auto.find(r=>isCorr(r));
  const rows=[[],[]],wid=[0,0];ind.map(r=>({r,z:sizeOf(r)})).sort((a,b)=>b.z[0]*b.z[1]-a.z[0]*a.z[1]).forEach(o=>{const k=wid[0]<=wid[1]?0:1;rows[k].push(o);wid[k]+=o.z[0]});
  let ox=0,oy=0;if(man.length){ox=0;oy=Math.max(...man.map(m=>m.y+m.h))+1}
  const hN=Math.max(0,...rows[0].map(o=>o.z[1])),L=Math.max(wid[0],wid[1],ind.length?3:0);
  let x=0;rows[0].forEach(o=>{res.push({s:o.r,x:ox+x,y:oy+hN-o.z[1],w:o.z[0],h:o.z[1],o:[{t:'door',s:'s',a:o.z[0]/2-.45,w:.9}],out:0});x+=o.z[0]});
  if(ind.length>1||corr)res.push({s:corr||null,corr:1,x:ox,y:oy+hN,w:L,h:C,o:[],out:0});
  x=0;const yS=oy+hN+(ind.length>1||corr?C:0);rows[1].forEach(o=>{res.push({s:o.r,x:ox+x,y:yS,w:o.z[0],h:o.z[1],o:[{t:'door',s:'n',a:o.z[0]/2-.45,w:.9}],out:0});x+=o.z[0]});
  let y2=yS+Math.max(0,...rows[1].map(o=>o.z[1]))+(ind.length?1.2:0);x=0;
  outd.forEach(r=>{const z=sizeOf(r);res.push({s:r,x:ox+x,y:oy+y2,w:z[0],h:z[1],o:[],out:1});x+=z[0]+1});
  res.forEach(r=>{if(r.s){r.st=secStatus(r.s.id)}});return res}
function houseModel(){const fl=inH('sections').filter(s=>!s.parent).sort((a,b)=>(a.order||0)-(b.order||0));
  const indoor=fl.filter(f=>!isOut(f)),outdoor=fl.filter(f=>isOut(f)&&!isRoof(f)),roofs=fl.filter(isRoof);
  const floors=[];let lv=0,maxW=0;
  indoor.forEach(f=>{const rs=layoutFloor(f);floors.push({f,rs,lv:lv++,ox:0});maxW=Math.max(maxW,...rs.map(r=>r.x+r.w),0)});
  let ox=maxW?maxW+3:0;outdoor.forEach(f=>{const rs=layoutFloor(f);rs.forEach(r=>r.out=1);floors.push({f,rs,lv:0,ox,ground:1});ox+=Math.max(6,...rs.map(r=>r.x+r.w))+3});
  roofs.forEach(f=>{const rs=layoutFloor(f);rs.forEach(r=>r.out=1);floors.push({f,rs,lv:lv++,ox:0,roof:1})});
  return floors}
/* where devices sit: saved position, else spread along the room walls */
function itemSpots(r){const its=inH('items').filter(i=>r.s&&i.secId===r.s.id);const n=its.length;return its.map((i,k)=>{if(i.pos&&i.pos.f===r.s.id)return{i,x:r.x+Math.min(r.w-.2,Math.max(.2,i.pos.x)),y:r.y+Math.min(r.h-.2,Math.max(.2,i.pos.y))};
  const per=Math.max(1,Math.ceil(n/2)),row=k<per?0:1,col=k%per;return{i,x:r.x+(col+1)*r.w/(per+1),y:r.y+(row?r.h-.45:.45)}})}
const KINDOF=i=>{const t=(i.name+' '+(i.cat||''));return /لمب|إنار|انار|ثري|نجف|light|lamp/i.test(t)?'lamp':/مكيف|تكييف|ac\b|air/i.test(t)?'ac':/ثلاج|فريز|fridge|freezer/i.test(t)?'fridge':/تلفز|شاش|tv|screen/i.test(t)?'tv':/سخان|heater|boiler/i.test(t)?'heater':/كنب|أريك|sofa/i.test(t)?'sofa':/سرير|bed/i.test(t)?'bed':/غسال|washer/i.test(t)?'washer':/كاميرا|camera|cctv/i.test(t)?'cam':/طفاي|extinguish/i.test(t)?'ext':/مضخ|pump/i.test(t)?'pump':'box'};
const ITC={ok:[80,96,104],needs:[232,163,23],broken:[214,69,65],external:[230,120,40],out:[140,140,140]};
const ICON2={lamp:'💡',ac:'❄',fridge:'🧊',tv:'📺',heater:'♨',sofa:'🛋',bed:'🛏',washer:'🌀',cam:'📷',ext:'🧯',pump:'⚙',box:'▪'};

/* ---------- home dashboard ---------- */
ui.hv=ui.hv||'3d';ui.d3=ui.d3||{yaw:-.65,pitch:.72,zoom:1,floor:'all',px:0,pz:0};
V.home=()=>{const h=H();const fl=inH('sections').filter(s=>!s.parent);
  const head=`<div class="hd"><h1>${esc(h.name)}</h1><div class="seg mini">${[['3d','3D'],['2d','2D']].map(([k,l])=>`<button data-a="hv" data-id="${k}" class="${ui.hv===k?'on':''}">${l}</button>`).join('')}</div></div>`;
  if(!fl.length)return head+`<div class="card hero-empty">${ico('cube')}<h2>${L('ابنِ بيتك خطوة بخطوة','Build your home step by step')}</h2><p>${L('أضف الأقسام الرئيسية مثل «الطابق الأرضي» أو «الحوش»، ثم الغرف داخلها. المجسم ثلاثي الأبعاد يُبنى تلقائياً مع كل إضافة.','Add main sections such as “Ground floor” or “Yard”, then rooms inside. The 3D model builds itself as you go.')}</p>${btn(L('＋ أول قسم','＋ First section'),'newSec')}</div>`+dash();
  const model=houseModel();const chips=model.length>1?`<div class="tabs fl"><button data-a="d3Floor" data-id="all" class="${ui.d3.floor==='all'?'on':''}">${L('الكل','All')}</button>${model.map(m=>`<button data-a="d3Floor" data-id="${esc(m.f.id)}" class="${ui.d3.floor===m.f.id?'on':''}">${esc(m.f.name)}</button>`).join('')}</div>`:'';
  const view=ui.hv==='2d'?plan2d(model):`<div class="fig3"><canvas id="c3"></canvas><div id="pick3"></div><div class="d3ctl"><button class="btn ghost sm" data-a="d3Zoom" data-id="1.25" aria-label="+">＋</button><button class="btn ghost sm" data-a="d3Zoom" data-id=".8" aria-label="-">－</button><button class="btn ghost sm" data-a="d3Reset" aria-label="reset">⟲</button></div></div>`;
  return head+chips+view+`<div class="legend"><span><i class="sd g"></i>${L('سليم','OK')}</span><span><i class="sd y"></i>${L('يحتاج متابعة','Attention')}</span><span><i class="sd r"></i>${L('عاجل','Urgent')}</span><span>📍 ${L('بلاغ مفتوح','Open issue')}</span><span class="note">${ui.hv==='3d'?L('اسحب للتدوير · إصبعان للتقريب والتحريك · اضغط غرفة','Drag to rotate · two fingers to zoom & pan · tap a room'):L('اضغط غرفة لفتحها · «تعديل» لتحريك الغرف والأجهزة','Tap a room · “Edit” to move rooms & devices')}</span></div>
  <div class="btns qa">${btn(L('＋ قسم','＋ Section'),'newSec','','ghost sm')}${can('item_edit')?btn(L('＋ جهاز','＋ Device'),'newItem','','ghost sm'):''}<a class="btn ghost sm" href="#sections">${L('شجرة الأقسام','Section tree')}</a><a class="btn ghost sm" href="#items">${L('الأجهزة','Devices')}</a></div>`+dash()};
A.hv=k=>{ui.hv=k;ui.d3.fit=true;draw()};A.d3Floor=id=>{ui.d3.floor=id;ui.d3.px=0;ui.d3.pz=0;ui.d3.zoom=1;ui.d3.fit=true;draw()};
A.d3Zoom=z=>{if(R3zoom)R3zoom(+z);else{ui.d3.zoom=Math.max(.25,Math.min(8,ui.d3.zoom*(+z)));R3&&R3()}};A.d3Reset=()=>{Object.assign(ui.d3,{yaw:-.65,pitch:.72,zoom:1,px:0,pz:0,fit:true});R3&&R3()};

/* ---------- 2D ---------- */
ui.planEdit=ui.planEdit||false;
function plan2d(model){const show=model.filter(m=>ui.d3.floor==='all'?true:m.f.id===ui.d3.floor);if(!show.length)return '';
  const ed=ui.planEdit&&can('sec_add');let y0=0,svgs='',W=0;const blocks=[];
  show.forEach(m=>{const mx=Math.max(4,...m.rs.map(r=>r.x+r.w)),my=Math.max(3,...m.rs.map(r=>r.y+r.h));blocks.push({m,y0,mx,my});W=Math.max(W,mx);y0+=my+(show.length>1?1.6:0)});
  const H2=y0;
  const STF={g:'rgba(29,127,85,.14)',y:'rgba(232,163,23,.22)',r:'rgba(195,39,43,.2)'},STS={g:'#1d7f55',y:'#c78a0a',r:'#c3272b'};
  for(const b of blocks){const m=b.m;if(show.length>1)svgs+=`<text x="0" y="${b.y0-.25+ .9}" font-size=".5" font-weight="700" fill="currentColor" opacity=".7">${esc(m.f.name)}</text>`;const dy=b.y0+(show.length>1?1.1:0);
    for(const r of m.rs){const x=r.x,y=r.y+dy;if(r.corr){svgs+=`<g ${r.s?`data-room="${esc(r.s.id)}"`:''}><rect x="${x}" y="${y}" width="${r.w}" height="${r.h}" fill="currentColor" opacity=".05"/><text x="${x+r.w/2}" y="${y+r.h/2+.15}" font-size=".38" text-anchor="middle" fill="currentColor" opacity=".55">${L('ممر','Corridor')}</text></g>`;continue}
      const st=r.st||'g',fs=Math.max(.3,Math.min(.5,r.w/7)),sel=ed&&ui.planSel===r.s.id;
      const ops=(r.o||[]).map(o=>{const Lh=o.s==='n'||o.s==='s';const a=Math.max(0,Math.min((Lh?r.w:r.h)-o.w,+o.a||0));let x1,y1,x2,y2;if(o.s==='n'){x1=x+a;y1=y;x2=x1+o.w;y2=y1}else if(o.s==='s'){x1=x+a;y1=y+r.h;x2=x1+o.w;y2=y1}else if(o.s==='w'){x1=x;y1=y+a;x2=x1;y2=y1+o.w}else{x1=x+r.w;y1=y+a;x2=x1;y2=y1+o.w}return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.t==='door'?'var(--card)':'#4aa3df'}" stroke-width="${o.t==='door'?.16:.12}"/>`}).join('');
      svgs+=`<g data-room="${esc(r.s.id)}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${r.w}" height="${r.h}" fill="${r.out?'rgba(90,160,90,.12)':STF[st]}" stroke="${sel?'#e8a317':r.out?'#6aa86a':STS[st]}" stroke-width="${sel?.12:r.out?.05:.08}" ${r.out?'stroke-dasharray=".25 .15"':''} rx=".06"/>${ops}<text x="${x+r.w/2}" y="${y+r.h/2}" font-size="${fs}" text-anchor="middle" fill="currentColor" font-weight="600">${esc(r.s.name)}</text><text x="${x+r.w/2}" y="${y+r.h/2+fs*1.1}" font-size="${fs*.68}" text-anchor="middle" fill="currentColor" opacity=".6" direction="ltr">${N(r.w,{maximumFractionDigits:1})}×${N(r.h,{maximumFractionDigits:1})}</text>${sel?`<rect data-handle="${esc(r.s.id)}" x="${x+r.w-.35}" y="${y+r.h-.35}" width=".7" height=".7" fill="#e8a317" rx=".12"/>`:''}</g>`;
      for(const sp of itemSpots(r)){const k=KINDOF(sp.i),c=ITC[sp.i.status||'ok'];svgs+=`<g data-pi="${esc(sp.i.id)}" data-room-of="${esc(r.s.id)}" style="cursor:pointer"><circle cx="${sp.x}" cy="${sp.y+dy-r.y+r.y}" r=".26" fill="rgb(${c})" stroke="#fff" stroke-width=".05"/><text x="${sp.x}" y="${sp.y+dy+.1}" font-size=".28" text-anchor="middle">${ICON2[k]}</text></g>`}
      const iss=inH('issues').filter(i=>isOpen(i)&&i.secId===r.s.id);if(iss.length){const pc=iss.some(i=>i.priority==='urgent')?'#c3272b':'#e07b16';svgs+=`<g data-pin="${esc(iss[0].id)}" style="cursor:pointer"><circle cx="${x+r.w-.35}" cy="${y+.35}" r=".28" fill="${pc}"/><text x="${x+r.w-.35}" y="${y+.45}" font-size=".3" text-anchor="middle" fill="#fff" font-weight="700">${N(iss.length)}</text></g>`}}}
  const sel=ed&&ui.planSel&&byId('sections',ui.planSel);
  return `<div class="plan${ed?' ed':''}"><svg id="planSvg" viewBox="-.4 -.4 ${W+.8} ${H2+.8}" style="width:100%;height:auto;max-height:58vh;display:block;color:var(--ink)">${svgs}</svg></div>
  ${ui.placeItem?`<div class="banner">${L('اضغط على مكان','Tap the spot for')} «${esc(byId('items',ui.placeItem)?.name||'')}» ${btn(L('إلغاء','Cancel'),'placeCancel','','sm ghost')}</div>`:''}
  ${can('sec_add')?`<div class="btns" style="margin-top:8px">${btn(ed?L('إنهاء التعديل','Done editing'):L('تعديل المخطط','Edit plan'),'planMode','',ed?'warn sm':'ghost sm')}${ed&&ui.d3.floor!=='all'?btn(L('إعادة الترتيب التلقائي','Auto-arrange'),'planAuto',ui.d3.floor,'ghost sm'):''}</div>`:''}
  ${sel?`<div class="card" style="margin-top:10px"><b>${esc(sel.name)}</b><p class="note">${L('اسحب الغرفة لتحريكها والمربع البرتقالي لتغيير حجمها.','Drag to move; drag the orange square to resize.')}</p><div class="btns">${btn(L('الأبعاد','Size'),'roomDims',sel.id,'sm ghost')}${btn(L('＋ باب أو نافذة','＋ Door/window'),'roomOpen',sel.id,'sm ghost')}${btn(L('وضع جهاز','Place device'),'placeItem',sel.id,'sm ghost')}</div></div>`:''}`}
/* freeze the current automatic layout of a floor so the user can move rooms freely */
function freezeFloor(fid){const m=houseModel().find(x=>x.f.id===fid);if(!m)return;m.rs.forEach(r=>{if(r.s&&!r.man&&!r.corr)upd('sections',r.s.id,{plan:{f:fid,x:r.x,y:r.y,w:r.w,h:r.h,o:r.o||[]}},'تثبيت المخطط')})}
A.planMode=()=>{ui.planEdit=!ui.planEdit;ui.planSel=null;ui.placeItem=null;draw()};A.placeCancel=()=>{ui.placeItem=null;draw()};
A.planAuto=fid=>{inH('sections').filter(s=>s.plan&&s.plan.f===fid).forEach(s=>upd('sections',s.id,{plan:null},'ترتيب تلقائي'));toast(L('تم الترتيب التلقائي','Auto-arranged'))};
A.roomDims=id=>{const s=byId('sections',id);const z=s.plan?[s.plan.w,s.plan.h]:sizeOf(s);openForm({title:L('أبعاد ','Size of ')+s.name,fields:[{k:'w',label:L('العرض (متر)','Width (m)'),type:'number',half:1},{k:'h',label:L('الطول (متر)','Length (m)'),type:'number',half:1}],data:{w:z[0],h:z[1]},onSave:v=>{const w=Math.max(.8,+v.w||z[0]),hh=Math.max(.8,+v.h||z[1]);upd('sections',id,{dims:N(w,{maximumFractionDigits:1,useGrouping:false})+'×'+N(hh,{maximumFractionDigits:1,useGrouping:false})+' م',plan:s.plan?{...s.plan,w,h:hh}:null},'أبعاد الغرفة')}})};
A.roomOpen=id=>{const s=byId('sections',id);const fid=floorOf(id);if(!s.plan){freezeFloor(fid)}setTimeout(()=>{const r=byId('sections',id);if(!r.plan)return;openForm({title:L('باب أو نافذة','Door or window'),fields:[{k:'t',label:L('النوع','Type'),type:'select',options:[['door',L('باب','Door')],['window',L('نافذة','Window')]],half:1},{k:'s',label:L('الجدار','Wall'),type:'select',options:[['n',L('الأعلى','Top')],['s',L('الأسفل','Bottom')],['e',L('اليمين','Right')],['w',L('اليسار','Left')]],half:1},{k:'a',label:L('المسافة من بداية الجدار (م)','Offset (m)'),type:'number',half:1},{k:'w',label:L('العرض (م)','Width (m)'),type:'number',half:1}],data:{t:'window',s:'n',a:.8,w:1.2},onSave:v=>{upd('sections',id,{plan:{...r.plan,o:[...(r.plan.o||[]),{t:v.t,s:v.s,a:+v.a||0,w:Math.max(.3,+v.w||1)}]}},'باب أو نافذة')}})},60)};
A.placeItem=rid0=>{const its=inH('items').filter(i=>i.secId===rid0);if(!its.length){toast(L('لا توجد أجهزة في هذا القسم','No devices in this room'));return}
  openForm({title:L('وضع جهاز','Place a device'),fields:[{k:'i',label:L('الجهاز','Device'),type:'select',options:its.map(i=>[i.id,i.name]),req:1}],onSave:v=>{ui.placeItem=v.i;ui.hv=ui.hv||'2d';draw()}})};
AFTER.home=()=>{if($('#c3'))setup3d();const svg=$('#planSvg');if(!svg)return;
  const pt=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const m=svg.getScreenCTM();return m?p.matrixTransform(m.inverse()):{x:0,y:0}};const ed=ui.planEdit&&can('sec_add');const snap=v=>Math.round(v*10)/10;
  const model=houseModel();const roomRect=id=>{for(const m of model)for(const r of m.rs)if(r.s&&r.s.id===id)return{m,r};return null};
  svg.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-handle],[data-room],[data-pi],[data-pin]');const p=pt(e);
    if(ui.placeItem){const it=byId('items',ui.placeItem);const g=e.target.closest('[data-room]');const rr=g&&roomRect(g.dataset.room);
      if(it&&rr&&rr.r.s.id===it.secId){upd('items',it.id,{pos:{f:it.secId,x:r1(p.x-rr.r.x),y:r1(p.y-(rr.r.y+ (svgOffset(rr.m))))}},'وضع جهاز');toast(L('تم','Done'))}else toast(L('اضغط داخل غرفة الجهاز','Tap inside the device’s room'));ui.placeItem=null;draw();return}
    if(!t)return;const k=t.dataset;DRAG={k:k.handle?'h':k.room?'r':k.pi?'i':'p',id:k.handle||k.room||k.pi||k.pin,x0:p.x,y0:p.y,moved:false,el:t};if(ed&&DRAG.k!=='p'){svg.setPointerCapture(e.pointerId);e.preventDefault()}});
  svg.addEventListener('pointermove',e=>{if(!DRAG||!ed)return;const p=pt(e),dx=p.x-DRAG.x0,dy=p.y-DRAG.y0;if(Math.abs(dx)+Math.abs(dy)>.08)DRAG.moved=true;if(!DRAG.moved)return;
    if(DRAG.k==='r'||DRAG.k==='i')DRAG.el.setAttribute('transform',`translate(${dx} ${dy})`);else if(DRAG.k==='h'){const rect=svg.querySelector(`[data-room="${DRAG.id}"] rect`);const rr=roomRect(DRAG.id);rect.setAttribute('width',Math.max(.8,rr.r.w+dx));rect.setAttribute('height',Math.max(.8,rr.r.h+dy));DRAG.el.setAttribute('transform',`translate(${dx} ${dy})`)}DRAG.dx=dx;DRAG.dy=dy});
  const end=()=>{if(!DRAG)return;const d=DRAG;DRAG=null;
    if(!d.moved||!ed){if(d.k==='p'){location.hash='issue-'+d.id;return}if(d.k==='i'){location.hash='item-'+d.id;return}if(ed){ui.planSel=d.id;draw();return}location.hash='sec-'+d.id;return}
    const rr=roomRect(d.k==='i'?byId('items',d.id).secId:d.id);if(!rr){draw();return}const fid=rr.m.f.id;
    if(d.k==='i'){const it=byId('items',d.id);const sp=itemSpots(rr.r).find(x=>x.i.id===d.id);upd('items',d.id,{pos:{f:it.secId,x:r1(sp.x-rr.r.x+d.dx),y:r1(sp.y-rr.r.y+d.dy)}},'نقل جهاز');draw();return}
    if(!rr.r.man)freezeFloor(fid);setTimeout(()=>{const s=byId('sections',d.id);const p=s.plan||{f:fid,x:rr.r.x,y:rr.r.y,w:rr.r.w,h:rr.r.h,o:rr.r.o};
      if(d.k==='r')upd('sections',d.id,{plan:{...p,x:Math.max(0,snap(p.x+d.dx)),y:Math.max(0,snap(p.y+d.dy))}},'تعديل المخطط');
      else upd('sections',d.id,{plan:{...p,w:Math.max(.8,snap(p.w+d.dx)),h:Math.max(.8,snap(p.h+d.dy))},dims:''},'تعديل المخطط');draw()},40)};
  svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',()=>{DRAG=null;draw()})};
function svgOffset(m){const show=houseModel().filter(x=>ui.d3.floor==='all'?true:x.f.id===ui.d3.floor);let y0=0;for(const x of show){if(x.f.id===m.f.id)return y0+(show.length>1?1.1:0);y0+=Math.max(3,...x.rs.map(r=>r.y+r.h))+(show.length>1?1.6:0)}return 0}
const r1=v=>Math.round(v*10)/10;

/* ---------- 3D renderer: perspective, cutaway front walls, near-plane clipping, inertia, pan & pinch ---------- */
let R3=null,R3stop=null,R3zoom=null;
function setup3d(){if(R3stop)R3stop();const cv=$('#c3');if(!cv)return;const ctx=cv.getContext('2d');const st=ui.d3;const FH=3.2,WH=2.7,SL=.18;
  const model=houseModel();const vis=model.filter(m=>st.floor==='all'||m.f.id===st.floor);const solo=st.floor!=='all';
  const F=[],labels=[],pins=[],picks=[];let mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9,mxz=0;
  const COL={g:[72,170,122],y:[232,163,23],r:[214,72,66]};
  const quad=(pts,c,a,kind,ref,cut)=>F.push({pts,c,a,kind,ref,cut});
  const box=(x0,y0,z0,w,d,h,c,a,kind,ref)=>{const x1=x0+w,y1=y0+d,z1=z0+h;quad([[x0,z1,y0],[x1,z1,y0],[x1,z1,y1],[x0,z1,y1]],c,a,kind,ref);
    quad([[x0,z0,y0],[x1,z0,y0],[x1,z1,y0],[x0,z1,y0]],c,a,kind,ref);quad([[x0,z0,y1],[x1,z0,y1],[x1,z1,y1],[x0,z1,y1]],c,a,kind,ref);quad([[x0,z0,y0],[x0,z0,y1],[x0,z1,y1],[x0,z1,y0]],c,a,kind,ref);quad([[x1,z0,y0],[x1,z0,y1],[x1,z1,y1],[x1,z1,y0]],c,a,kind,ref)};
  /* wall with door/window gaps, outward normal known for cutaway */
  const wall=(ax,ay,bx,by,z,len,ops,nx,ny,tint)=>{const segs=[[0,len]];const holes=ops.map(o=>[Math.max(0,o.a),Math.min(len,o.a+o.w),o.t]).filter(h=>h[1]>h[0]).sort((a,b)=>a[0]-b[0]);
    const pt=(t,zz)=>[ax+(bx-ax)*t/len,zz,ay+(by-ay)*t/len];let cur=0;const parts=[];for(const h of holes){if(h[0]>cur)parts.push([cur,h[0],z,z+WH]);if(h[2]==='door')parts.push([h[0],h[1],z+2.1,z+WH]);else{parts.push([h[0],h[1],z,z+.9]);parts.push([h[0],h[1],z+2.05,z+WH]);quad([pt(h[0],z+.9),pt(h[1],z+.9),pt(h[1],z+2.05),pt(h[0],z+2.05)],[150,200,235],.45,'glass',null,[nx,ny])}cur=h[1]}if(cur<len)parts.push([cur,len,z,z+WH]);
    for(const p of parts)quad([pt(p[0],p[2]),pt(p[1],p[2]),pt(p[1],p[3]),pt(p[0],p[3])],tint,.9,'wall',null,[nx,ny])};
  vis.forEach(m=>{const z=(solo?0:m.lv*FH*1.9),ox=m.ox||0;
    m.rs.forEach(r=>{const x0=r.x+ox,y0=r.y,x1=x0+r.w,y1=y0+r.h;mnx=Math.min(mnx,x0);mny=Math.min(mny,y0);mxx=Math.max(mxx,x1);mxy=Math.max(mxy,y1);
      if(r.corr){box(x0,y0,z-SL,r.w,r.h,SL,[214,208,196],1,'slab',r.s?{r,m}:null);return}
      const c=COL[r.st||'g'];const fc=r.out?[150,196,140]:c.map(v=>Math.round(v*.38+255*.62));box(x0,y0,z-SL,r.w,r.h,SL,fc,1,'floor',{r,m});
      if(!r.out&&!m.roof){const tint=c.map(v=>Math.round(v*.18+236*.82));const byS=s=>(r.o||[]).filter(o=>o.s===s);
        wall(x0,y0,x1,y0,z,r.w,byS('n'),0,-1,tint);wall(x0,y1,x1,y1,z,r.w,byS('s'),0,1,tint);wall(x0,y0,x0,y1,z,r.h,byS('w'),-1,0,tint);wall(x1,y0,x1,y1,z,r.h,byS('e'),1,0,tint)}
      mxz=Math.max(mxz,z+WH);labels.push({r,x:(x0+x1)/2,y:z+.05,z:(y0+y1)/2});
      for(const sp of itemSpots(r)){const k=KINDOF(sp.i),c2=ITC[sp.i.status||'ok'],x=sp.x+ox,y=sp.y;const ref={item:sp.i,r,m};
        if(k==='lamp'){box(x-.18,y-.18,z+WH-.12,.36,.36,.08,[255,214,102],1,'item',ref);pins.push({x,y:z+WH-.25,z:y,glow:1})}
        else if(k==='ac')box(x-.5,y-.12,z+2.15,1,.24,.32,sp.i.status&&sp.i.status!=='ok'?c2:[236,240,242],1,'item',ref);
        else if(k==='fridge')box(x-.35,y-.35,z,.7,.7,1.8,sp.i.status&&sp.i.status!=='ok'?c2:[205,212,218],1,'item',ref);
        else if(k==='tv')box(x-.6,y-.05,z+.8,1.2,.1,.7,[40,44,52],1,'item',ref);
        else if(k==='sofa')box(x-.9,y-.4,z,1.8,.8,.75,[150,120,100],1,'item',ref);
        else if(k==='bed')box(x-.8,y-1,z,1.6,2,.5,[180,190,210],1,'item',ref);
        else if(k==='heater')box(x-.25,y-.15,z+1.5,.5,.3,.7,[225,225,225],1,'item',ref);
        else box(x-.2,y-.2,z,.4,.4,.5,c2,1,'item',ref);
        if(sp.i.status&&sp.i.status!=='ok')pins.push({x,y:z+(k==='ac'?2.9:k==='fridge'?2.2:1.2),z:y,c:sp.i.status==='needs'?'#e8a317':'#d64541',small:1})}
      if(r.s){const iss=inH('issues').filter(i=>isOpen(i)&&i.secId===r.s.id);if(iss.length){const u=iss.some(i=>i.priority==='urgent');pins.push({x:x1-.5,y:z+WH+.7,z:y0+.5,c:u?'#c3272b':'#e07b16',n:iss.length,label:iss[0].title,issue:iss[0].id})}}})});
  if(!F.length)return;
  const C={x:(mnx+mxx)/2,y:mxz/3,z:(mny+mxy)/2},span=Math.max(mxx-mnx,mxy-mny,mxz,5);
  F.forEach(f=>{const [a,b,c]=f.pts;const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;f.n=n.map(x=>x/l);
    f.ctr=[f.pts.reduce((s,p)=>s+p[0],0)/4,f.pts.reduce((s,p)=>s+p[1],0)/4,f.pts.reduce((s,p)=>s+p[2],0)/4]});
  const LD=[.4,.82,.35];let W=0,Hh=0,dpr=1,drawn=[];
  const cam=()=>{const D=span*1.12/st.zoom;const cp=Math.cos(st.pitch),sp=Math.sin(st.pitch),cy=Math.cos(st.yaw),sy=Math.sin(st.yaw);const tx=C.x+st.px,tz=C.z+st.pz;return{D,cp,sp,cy,sy,tx,tz,pos:[tx-sy*cp*D,C.y+sp*D,tz-cy*cp*D]}};
  let K=cam();
  const toCam=p=>{const x=p[0]-K.tx,y=p[1]-C.y,z=p[2]-K.tz;const x1=x*K.cy-z*K.sy,z1=x*K.sy+z*K.cy;const y2=y*K.cp+z1*K.sp,z2=-y*K.sp+z1*K.cp;return[x1,y2,z2+K.D]};
  const NEAR=.25;const fpx=()=>Math.min(W,Hh)*1.05;
  const clip=P=>{const out=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];const ia=a[2]>=NEAR,ib=b[2]>=NEAR;if(ia)out.push(a);if(ia!==ib){const t=(NEAR-a[2])/(b[2]-a[2]);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,NEAR])}}return out};
  const scr=p=>{const f=fpx();return[W/2+p[0]*f/p[2],Hh/2-p[1]*f/p[2],p[2]]};
  function paint(){const rc=cv.getBoundingClientRect();const busy=performance.now()-actT<160;dpr=Math.min(busy?1.25:2.5,window.devicePixelRatio||1);if(!rc.width)return;if(cv.width!==Math.round(rc.width*dpr)||cv.height!==Math.round(rc.height*dpr)){cv.width=Math.round(rc.width*dpr);cv.height=Math.round(rc.height*dpr)}W=rc.width;Hh=rc.height;K=cam();if(st.fit!==false){st.fit=false;autoFit()}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,Hh);
    /* ground grid */
    ctx.strokeStyle='rgba(120,140,140,.16)';ctx.lineWidth=1;const g0x=Math.floor(mnx)-4,g1x=Math.ceil(mxx)+4,g0z=Math.floor(mny)-4,g1z=Math.ceil(mxy)+4;
    for(let x=g0x;x<=g1x;x+=2){const a=clip([toCam([x,-.2,g0z]),toCam([x,-.2,g1z])].concat([]));if(a.length>=2){const s1=scr(a[0]),s2=scr(a[a.length-1]);ctx.beginPath();ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);ctx.stroke()}}
    for(let z=g0z;z<=g1z;z+=2){const a=clip([toCam([g0x,-.2,z]),toCam([g1x,-.2,z])]);if(a.length>=2){const s1=scr(a[0]),s2=scr(a[a.length-1]);ctx.beginPath();ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);ctx.stroke()}}
    drawn=[];for(const f of F){const P=clip(f.pts.map(toCam));if(P.length<3)continue;let a=f.a;
      if(f.cut){const v=[K.pos[0]-f.ctr[0],0,K.pos[2]-f.ctr[2]];if(f.cut[0]*v[0]+f.cut[1]*v[2]>0)a=f.kind==='glass'?.12:.13}
      drawn.push({f,S:P.map(scr),d:P.reduce((s,p)=>s+p[2],0)/P.length,a})}
    drawn.sort((x,y)=>y.d-x.d);
    for(const {f,S,a} of drawn){const k=f.kind==='floor'||f.kind==='slab'?(f.n[1]>.5?1:.78):.6+.4*Math.abs(f.n[0]*LD[0]+f.n[1]*LD[1]+f.n[2]*LD[2]);const c=f.c.map(v=>Math.min(255,Math.round(v*k)));
      ctx.beginPath();S.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=`rgba(${c[0]},${c[1]},${c[2]},${a})`;ctx.fill();
      if(a>.3){ctx.strokeStyle=f.kind==='wall'?'rgba(50,70,70,.28)':'rgba(50,70,70,.18)';ctx.lineWidth=.8;ctx.stroke()}}
    picks.length=0;
    for(const p of pins){const c=toCam([p.x,p.y,p.z]);if(c[2]<NEAR)continue;const s=scr(c);const rr=Math.max(p.small?4:7,Math.min(p.small?9:16,(p.small?120:220)/c[2]));
      if(p.glow){const g=ctx.createRadialGradient(s[0],s[1],0,s[0],s[1],rr*3);g.addColorStop(0,'rgba(255,220,120,.55)');g.addColorStop(1,'rgba(255,220,120,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(s[0],s[1],rr*3,0,7);ctx.fill();continue}
      ctx.beginPath();ctx.arc(s[0],s[1],rr,0,7);ctx.fillStyle=p.c;ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
      if(p.n){ctx.fillStyle='#fff';ctx.font=`700 ${rr*1.1}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(N(p.n),s[0],s[1]+1);picks.push({x:s[0],y:s[1],r:rr+4,issue:p.issue})}}
    ctx.direction=EN()?'ltr':'rtl';ctx.textAlign='center';ctx.textBaseline='middle';
    for(const l of labels){const c=toCam([l.x,l.y,l.z]);if(c[2]<NEAR)continue;const s=scr(c);const fs=Math.max(10,Math.min(14,240/c[2]));ctx.font=`600 ${fs}px "Bayti Sans","IBM Plex Sans Arabic",Tahoma,sans-serif`;const t=l.r.corr?L('ممر','Corridor'):l.r.s.name;const tw=ctx.measureText(t).width+12;
      ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.roundRect?ctx.roundRect(s[0]-tw/2,s[1]-fs*.8,tw,fs*1.6,7):ctx.rect(s[0]-tw/2,s[1]-fs*.8,tw,fs*1.6);ctx.fill();ctx.fillStyle='#13201f';ctx.fillText(t,s[0],s[1]+1)}}
  let raf=0,dirty=false,actT=0,actTm=0;const act=()=>{actT=performance.now();clearTimeout(actTm);actTm=setTimeout(()=>{actT=0;req()},180)};const req=()=>{dirty=true;if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(dirty){dirty=false;paint()}})};R3=req;
  const ro=new ResizeObserver(req);ro.observe(cv);
  /* gestures: 1 finger rotate (any direction), 2 fingers pinch + pan, wheel zoom, inertia */
  const pan=(sx,sy)=>{const k=span*1.12/st.zoom/(Math.min(W,Hh)*1.05);const dx=sx*k,dy=sy*k/Math.max(.35,Math.sin(st.pitch));st.px+=-K.cy*dx+K.sy*dy;st.pz+=K.sy*dx+K.cy*dy};
  const ptrs=new Map();let last=null,vel=[0,0],moved=0,pinch=null,inert=0,lastT=0;
  const stopInert=()=>{if(inert){cancelAnimationFrame(inert);inert=0}};
  cv.onpointerdown=e=>{stopInert();cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;last={x:e.clientX,y:e.clientY};lastT=performance.now();vel=[0,0];
    if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:st.zoom,mx:(a.x+b.x)/2,my:(a.y+b.y)/2}}};
  cv.onpointermove=e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(ptrs.size>=2&&pinch){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;const rc=cv.getBoundingClientRect();act();zoomAt(pinch.z*d/pinch.d,mx-rc.left,my-rc.top);
      pan(mx-pinch.mx,my-pinch.my);pinch.mx=mx;pinch.my=my;moved=9;req();return}
    if(e.buttons===2||e.shiftKey){act();pan(e.clientX-last.x,e.clientY-last.y);last={x:e.clientX,y:e.clientY};moved=9;req();return}
    const dx=e.clientX-last.x,dy=e.clientY-last.y,now=performance.now(),dt=Math.max(1,now-lastT);if(Math.abs(dx)+Math.abs(dy)>0)moved+=Math.abs(dx)+Math.abs(dy);
    act();st.yaw+=dx*.0085;st.pitch=Math.max(.04,Math.min(1.55,st.pitch+dy*.0065));vel=[dx/dt*16,dy/dt*16];last={x:e.clientX,y:e.clientY};lastT=now;req()};
  const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;if(ptrs.size)return;
    if(moved<6){tap(e);return}if(Math.abs(vel[0])+Math.abs(vel[1])>1){const step=()=>{act();vel=[vel[0]*.92,vel[1]*.92];st.yaw+=vel[0]*.0085;st.pitch=Math.max(.04,Math.min(1.55,st.pitch+vel[1]*.0065));paint();if(Math.abs(vel[0])+Math.abs(vel[1])>.15)inert=requestAnimationFrame(step);else inert=0};inert=requestAnimationFrame(step)}};
  cv.onpointerup=up;cv.onpointercancel=e=>{ptrs.delete(e.pointerId);pinch=null};cv.oncontextmenu=e=>e.preventDefault();
  cv.onwheel=e=>{e.preventDefault();const rc=cv.getBoundingClientRect();const dy=e.deltaMode===1?e.deltaY*16:e.deltaY;smoothZoom(Math.exp(-Math.max(-300,Math.min(300,dy))*.0022),e.clientX-rc.left,e.clientY-rc.top)};
  /* zoom toward a screen point (keeps what is under the fingers/cursor in place) and eased zoom for wheel & buttons */
  const clampZ=z=>Math.max(.25,Math.min(8,z));
  function zoomAt(nz,sx,sy){nz=clampZ(nz);if(sx==null||!W){st.zoom=nz;return}const a=unproject(sx,sy,0);st.zoom=nz;K=cam();const b=unproject(sx,sy,0);if(a&&b){st.px+=a[0]-b[0];st.pz+=a[2]-b[2];K=cam()}}
  let zt=0,zx=null,zy=null,zA=0;
  function smoothZoom(f,sx,sy){stopInert();zt=clampZ((zt||st.zoom)*f);zx=sx;zy=sy;if(!zA)zA=requestAnimationFrame(stepZ)}
  function stepZ(){act();const d=zt-st.zoom;if(Math.abs(d)<.003*st.zoom){zoomAt(zt,zx,zy);paint();zA=0;zt=0;return}zoomAt(st.zoom+d*.3,zx,zy);paint();zA=requestAnimationFrame(stepZ)}
  R3zoom=f=>smoothZoom(f,W/2,Hh/2);
  /* frame the whole model on screen (first view, floor change, reset) */
  function autoFit(){for(let it=0;it<4;it++){K=cam();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const f of F)for(const p of f.pts){const c=toCam(p);if(c[2]<NEAR)continue;const q=scr(c);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
    if(x1<x0)break;const a=unproject((x0+x1)/2,(y0+y1)/2,0),b=unproject(W/2,Hh/2,0);if(a&&b){st.px+=a[0]-b[0];st.pz+=a[2]-b[2]}
    const k=Math.min(W*.9/Math.max(1,x1-x0),Hh*.86/Math.max(1,y1-y0));st.zoom=clampZ(st.zoom*Math.max(.5,Math.min(2,k)))}K=cam()}
  let lastTap=0;
  function tap(e){const rc=cv.getBoundingClientRect(),x=e.clientX-rc.left,y=e.clientY-rc.top;const box=$('#pick3');
    const pin=picks.find(p=>Math.hypot(p.x-x,p.y-y)<p.r);if(pin){location.hash='issue-'+pin.issue;return}
    const inside=S=>{let c=false;for(let i=0,j=S.length-1;i<S.length;j=i++){const a=S[i],b=S[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
    const hit=[...drawn].reverse().find(d=>(d.f.kind==='floor'||d.f.kind==='item'||d.f.kind==='slab')&&d.f.ref&&inside(d.S));
    if(ui.placeItem&&hit&&hit.f.ref.r){const it=byId('items',ui.placeItem),r=hit.f.ref.r;if(it&&r.s&&r.s.id===it.secId){const p=unproject(x,y,(hit.f.ref.m.lv||0)*(solo?0:FH*1.9));if(p){upd('items',it.id,{pos:{f:it.secId,x:r1(p[0]-(r.x+(hit.f.ref.m.ox||0))),y:r1(p[2]-r.y)}},'وضع جهاز');toast(L('تم','Done'))}}else toast(L('اضغط داخل غرفة الجهاز','Tap inside the device’s room'));ui.placeItem=null;return}
    if(!hit){box.innerHTML='';return}
    const now=Date.now();if(now-lastTap<320&&hit.f.ref.r){const r=hit.f.ref.r;st.px=(r.x+r.w/2+(hit.f.ref.m.ox||0))-C.x;st.pz=(r.y+r.h/2)-C.z;K=cam();smoothZoom(Math.min(8,Math.max(2.2,st.zoom*1.6))/st.zoom,W/2,Hh/2)}lastTap=now;
    if(hit.f.ref.item){const i=hit.f.ref.item;box.innerHTML=`<div class="card"><b>${esc(i.name)}</b> ${chip(ITST[i.status||'ok'][0],ITST[i.status||'ok'][1])}<div class="note">${esc(i.cat||'')}</div><div class="btns" style="margin-top:8px"><a class="btn sm" href="#item-${esc(i.id)}">${L('فتح','Open')}</a>${can('issue_new')?btn(L('بلاغ','Report'),'newIssue','item:'+i.id,'sm ghost'):''}${can('item_edit')?btn(L('تحريك','Move'),'move3d',i.id,'sm ghost'):''}</div></div>`;return}
    const r=hit.f.ref.r;if(!r.s){box.innerHTML='';return}const s=r.s,set=desc(s.id);const its=inH('items').filter(i=>set.has(i.secId)),iss=inH('issues').filter(i=>isOpen(i)&&set.has(i.secId)),st2=secStatus(s.id);
    box.innerHTML=`<div class="card"><b>${esc(s.name)}</b> ${chip(STL[st2],st2)}<div class="note">${N(its.length)} ${L('جهاز','devices')} · ${N(iss.length)} ${L('بلاغ مفتوح','open issues')} · ${N(r.w,{maximumFractionDigits:1})}×${N(r.h,{maximumFractionDigits:1})} ${L('م','m')}</div>${iss.slice(0,3).map(i=>`<div><a href="#issue-${esc(i.id)}" style="text-decoration:underline">${esc(i.title)}</a> ${chip(IST[i.status],ISTC[i.status])}</div>`).join('')}
    <div class="btns" style="margin-top:8px"><a class="btn sm" href="#sec-${esc(s.id)}">${L('فتح','Open')}</a>${can('issue_new')?btn(L('بلاغ هنا','Report here'),'newIssue','sec:'+s.id,'sm ghost'):''}${can('item_edit')?btn(L('＋ جهاز','＋ Device'),'newItem',s.id,'sm ghost'):''}${can('sec_add')?btn(L('الأبعاد','Size'),'roomDims',s.id,'sm ghost'):''}</div></div>`}
  function unproject(x,y,planeY){/* cast a ray from the camera through the screen point to the floor plane */
    const f=fpx();const dx=(x-W/2)/f,dy=-(y-Hh/2)/f;const dir=[dx,dy,1];/* camera space to world */
    const y2=dir[1],z2=dir[2];const yW=y2*K.cp-z2*K.sp,z1=y2*K.sp+z2*K.cp;const xW=dir[0]*K.cy+z1*K.sy,zW=-dir[0]*K.sy+z1*K.cy;const o=K.pos;if(Math.abs(yW)<1e-6)return null;const t=(planeY-o[1])/yW;if(t<0)return null;return[o[0]+xW*t,planeY,o[2]+zW*t]}
  R3stop=()=>{ro.disconnect();stopInert();if(raf)cancelAnimationFrame(raf);if(zA)cancelAnimationFrame(zA);R3zoom=null};paint()}
A.move3d=id=>{ui.placeItem=id;toast(L('اضغط على المكان الجديد داخل الغرفة','Tap the new spot inside the room'))};

/* ---------- dashboard: KPIs + charts ---------- */
function dash(){const td=todayS(),mo=td.slice(0,7);const iss=inH('issues'),tasks=inH('tasks').filter(t=>!t.paused&&!t.doneOnce&&t.due);
  const ex=inH('expenses').filter(e=>e.status!=='rejected');const monthSpend=ex.filter(e=>(e.date||'').startsWith(mo)).reduce((a,e)=>a+(e.amount||0)-(e.refund||0),0);
  const bud=typeof budgetsState==='function'?budgetsState():[];const budTot=bud.reduce((a,b)=>a+b.limit,0),budUsed=bud.reduce((a,b)=>a+b.spent,0);
  const docs=typeof docsExpiring==='function'?docsExpiring(60).length:0,rent=typeof rentDue==='function'?rentDue(H().id).length:0;
  const late=tasks.filter(t=>t.due<td).length,open=iss.filter(isOpen).length;
  const K=[[open,L('بلاغ مفتوح','Open issues'),open?'y':'','works'],[late,L('عمل متأخر','Overdue'),late?'r':'','works'],[money(monthSpend),L('مصروف الشهر','Spent this month'),'','money'],[budTot?money(budTot-budUsed):'—',L('المتبقي من الميزانيات','Budget left'),budTot&&budUsed>budTot?'r':'','money'],[docs,L('وثيقة تنتهي قريباً','Docs expiring'),docs?'y':'','people'],[rent,L('إيجار مستحق','Rent due'),rent?'y':'','money']];
  const kp=`<div class="kgrid">${K.map(([v,l,c,h])=>`<a class="kc ${c}" href="#${h}"><b>${typeof v==='number'?N(v):esc(v)}</b><span>${esc(l)}</span></a>`).join('')}</div>`;
  /* charts */
  const stc={open:iss.filter(i=>['new','assigned','reopened'].includes(i.status)).length,work:iss.filter(i=>['work','wait'].includes(i.status)).length,fixed:iss.filter(i=>i.status==='fixed').length,closed:iss.filter(i=>i.status==='closed'&&i.closedAt&&dd(i.closedAt,td)<=30).length};
  const donut=donutSVG([[stc.open,'#d64541',L('جديدة','New')],[stc.work,'#e8a317',L('قيد العمل','In progress')],[stc.fixed,'#4a90c2',L('بانتظار الاعتماد','Awaiting approval')],[stc.closed,'#3a9d6e',L('أُغلقت خلال ٣٠ يوماً','Closed (30d)')]]);
  const byCat={};ex.filter(e=>(e.date||'').startsWith(mo)).forEach(e=>{const k=EXC[e.cat]||L('أخرى','Other');byCat[k]=(byCat[k]||0)+(e.amount||0)});
  const months=[];for(let k=5;k>=0;k--){const m=addMonths(mo+'-15',-k).slice(0,7);months.push(m)}const ms=months.map(m=>ex.filter(e=>(e.date||'').startsWith(m)).reduce((a,e)=>a+(e.amount||0)-(e.refund||0),0));
  const inc=months.map(m=>typeof incomeOf==='function'?incomeOf(m):0);
  const hist=inH('tasks').flatMap(t=>(t.history||[]).filter(x=>!x.skipped&&x.doneAt&&dd(x.doneAt,td)<=30));const ontime=hist.filter(x=>x.doneAt.slice(0,10)<=x.due).length;const rate=hist.length?Math.round(ontime/hist.length*100):null;
  const bySec={};iss.forEach(i=>{const top=secPath(i.secId)[0]?.name||L('عام','General');bySec[top]=(bySec[top]||0)+1});
  const card=(t,body,cls='')=>`<div class="card ch ${cls}"><h3>${esc(t)}</h3>${body}</div>`;
  return `<section class="sec"><h2>${L('نظرة سريعة','At a glance')}</h2>${kp}</section><section class="sec"><h2>${L('التقارير','Reports')}</h2><div class="cgrid">
  ${card(L('حالة البلاغات','Issues by status'),donut)}
  ${card(L('المصروف آخر ٦ أشهر','Spending, last 6 months'),lineSVG(months.map(m=>fd(m+'-15',{month:'short'})),[[ms,'#0e7a86',L('المصروف','Spent')],...(inc.some(x=>x)?[[inc,'#3a9d6e',L('دخل الإيجار','Rent income')]]:[])]))}
  ${card(L('مصروف هذا الشهر حسب البند','This month by category'),barsH(Object.entries(byCat).sort((a,b)=>b[1]-a[1]).slice(0,6),money))}
  ${card(L('الالتزام بالمواعيد (٣٠ يوماً)','On-time rate (30 days)'),gaugeSVG(rate))}
  ${bud.length?card(L('الميزانيات','Budgets'),bud.slice(0,5).map(b=>{const p=b.limit?Math.min(100,b.spent/b.limit*100):0;return `<div class="brow"><span>${esc(b.name)}</span><div class="bar"><i class="${b.spent>b.limit?'r':p>=80?'y':''}" style="width:${p}%"></i></div><span class="v">${esc(money(b.limit-b.spent))}</span></div>`}).join('')):''}
  ${card(L('الأعطال حسب القسم','Issues by area'),barsH(Object.entries(bySec).sort((a,b)=>b[1]-a[1]).slice(0,6),N))}
  </div><div class="btns" style="margin-top:10px"><a class="btn ghost sm" href="#reports">${L('كل التقارير والتصدير','All reports & export')}</a></div></section>`}
function donutSVG(parts,center){const tot=parts.reduce((a,p)=>a+p[0],0);let a0=-Math.PI/2,paths='';const R=42,r=27;
  if(!tot)paths=`<circle cx="50" cy="50" r="${(R+r)/2}" fill="none" stroke="var(--soft)" stroke-width="${R-r}"/>`;
  else parts.forEach(([v,c])=>{if(!v)return;const a1=a0+v/tot*Math.PI*2-.0001;const big=a1-a0>Math.PI?1:0;const p=(rr,a)=>[50+rr*Math.cos(a),50+rr*Math.sin(a)];const [x1,y1]=p(R,a0),[x2,y2]=p(R,a1),[x3,y3]=p(r,a1),[x4,y4]=p(r,a0);paths+=`<path d="M${x1} ${y1}A${R} ${R} 0 ${big} 1 ${x2} ${y2}L${x3} ${y3}A${r} ${r} 0 ${big} 0 ${x4} ${y4}Z" fill="${c}"/>`;a0=a1});
  return `<div class="donut"><svg viewBox="0 0 100 100" width="120" height="120">${paths}<text x="50" y="55" text-anchor="middle" font-size="${center!=null?11:18}" font-weight="700" fill="currentColor">${esc(center!=null?center:N(tot))}</text></svg><ul>${parts.map(([v,c,l])=>`<li><i style="background:${c}"></i>${esc(l)}<b>${N(v)}</b></li>`).join('')}</ul></div>`}
function lineSVG(lbl,series){const W=320,H=150,p=[26,12,18,22];const mx=Math.max(1,...series.flatMap(s=>s[0]));const n=lbl.length;const X=i=>p[3]+i*(W-p[1]-p[3])/Math.max(1,n-1),Y=v=>H-p[2]-(v/mx)*(H-p[0]-p[2]);
  let g='';for(let k=0;k<=3;k++){const y=Y(mx*k/3);g+=`<line x1="${p[3]}" x2="${W-p[1]}" y1="${y}" y2="${y}" stroke="currentColor" opacity=".08"/>`}
  const sv=series.map(([d,c],si)=>{const pts=d.map((v,i)=>[X(i),Y(v)]);const ln=pts.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)).join('');return (si===0?`<path d="${ln}L${X(n-1)} ${H-p[2]}L${X(0)} ${H-p[2]}Z" fill="${c}" opacity=".12"/>`:'')+`<path d="${ln}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"/>`+pts.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="2.8" fill="${c}"/>`).join('')}).join('');
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;color:var(--ink)">${g}${sv}${lbl.map((l,i)=>`<text x="${X(i)}" y="${H-4}" font-size="10" text-anchor="middle" fill="currentColor" opacity=".6">${esc(l)}</text>`).join('')}</svg>${series.length>1?`<div class="lg">${series.map(s=>`<span><i style="background:${s[1]}"></i>${esc(s[2])}</span>`).join('')}</div>`:''}<div class="note" style="text-align:center">${L('الأعلى','Peak')}: ${esc(money(Math.max(...series[0][0])))}</div>`}
function barsH(rows,fmt){if(!rows.length)return `<p class="note">${L('لا بيانات بعد','No data yet')}</p>`;const mx=Math.max(...rows.map(r=>r[1]),1);const cs=['#0e7a86','#3a9d6e','#e8a317','#d64541','#4a90c2','#8e6cc2'];return rows.map((r,i)=>`<div class="brow"><span>${esc(r[0])}</span><div class="bar"><i style="width:${r[1]/mx*100}%;background:${cs[i%cs.length]}"></i></div><span class="v">${esc(fmt(r[1]))}</span></div>`).join('')}
function gaugeSVG(v){const a=v==null?0:v/100;const R=40,cx=60,cy=56;const p=t=>[cx+R*Math.cos(Math.PI*(1-t)),cy-R*Math.sin(Math.PI*(1-t))];const [x1,y1]=p(0),[x2,y2]=p(1),[x3,y3]=p(a);const c=v==null?'var(--soft)':v>=80?'#3a9d6e':v>=50?'#e8a317':'#d64541';
  return `<svg viewBox="0 0 120 70" style="width:100%;max-width:220px;display:block;margin:auto;color:var(--ink)"><path d="M${x1} ${y1}A${R} ${R} 0 0 1 ${x2} ${y2}" fill="none" stroke="var(--soft)" stroke-width="11" stroke-linecap="round"/>${v?`<path d="M${x1} ${y1}A${R} ${R} 0 0 1 ${x3} ${y3}" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/>`:''}<text x="60" y="58" text-anchor="middle" font-size="20" font-weight="700" fill="currentColor">${v==null?'—':N(v)+'%'}</text></svg><p class="note" style="text-align:center;margin:0">${v==null?L('لا مهام منفذة بعد','No completed tasks yet'):L('من المهام نُفذت في موعدها','of tasks done on time')}</p>`}

/* old plan routes now open the home model */
V.plan=id=>{ui.hv='2d';if(id&&byId('sections',id))ui.d3.floor=id;return V.home()};V.d3=()=>{ui.hv='3d';return V.home()};AFTER.plan=AFTER.home;AFTER.d3=AFTER.home;
