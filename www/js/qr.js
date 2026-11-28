/* ---------- QR codes ---------- */
function qrSVG(text,px){if(!window.QRGen)return '';const m=QRGen(text),n=m.length,q=2;let d='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(m[r][c])d+=`M${c+q} ${r+q}h1v1h-1z`;return `<svg viewBox="0 0 ${n+2*q} ${n+2*q}" width="${px}" height="${px}" shape-rendering="crispEdges" style="background:#fff;border-radius:8px" role="img" aria-label="رمز QR"><path d="${d}" fill="#000"/></svg>`}
async function saveFile(name,blob){if(!DL){toast('الحفظ غير متاح هنا');return}try{await DL.save({filename:name,data:blob})}catch(e){toast('لم يتم الحفظ')}}
A.qrSave=async id=>{const it=byId('items',id);if(!it||!window.QRGen)return;const m=QRGen('bayti:item:'+id),n=m.length,cell=14,pad=40,W=n*cell+pad*2,Hh=W+90;const c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,Hh);x.fillStyle='#000';
  for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(m[r][k])x.fillRect(pad+k*cell,pad+r*cell,cell,cell);x.direction='rtl';x.textAlign='center';x.font='bold 30px "IBM Plex Sans Arabic",Tahoma,sans-serif';x.fillText(it.name.slice(0,30),W/2,W+30);x.font='20px monospace';x.direction='ltr';x.fillText(id,W/2,W+66);
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));saveFile('qr-'+id+'.png',blob)};
function handleCode(v){v=String(v||'').trim();const m=v.match(/bayti:item:([a-z0-9]+)/i)||v.match(/item-([a-z0-9]+)/i)||v.match(/^([a-z0-9]{8,40})$/i);const id=m&&m[1];const it=id&&byId('items',id);
  if(it){closeModal();location.hash='item-'+id;toast('تم: '+it.name)}else toast('لم أجد غرضاً بهذا الرمز')}
A.scan=()=>{const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.setAttribute('capture','environment');
  inp.onchange=async()=>{const f=inp.files[0];if(!f)return;if('BarcodeDetector' in window){try{const det=new BarcodeDetector({formats:['qr_code']});const codes=await det.detect(await createImageBitmap(f));if(codes.length){handleCode(codes[0].rawValue);return}toast('لم يُقرأ رمز في الصورة، قرّب الكاميرا وأعد المحاولة');return}catch(e){}}A.scanCode()};
  modal('مسح رمز QR',`<div class="fm"><p>صوّر رمز QR الملصق على الجهاز لفتح بطاقته أو تسجيل بلاغ عنه.</p><div class="btns"><button class="btn" type="button" id="scanb">📷 تصوير الرمز</button>${btn('كتابة الرمز يدوياً','scanCode','','ghost')}</div></div>`);$('#scanb').onclick=()=>inp.click()};
A.scanCode=()=>openForm({title:'رمز الجهاز',fields:[{k:'c',label:'الرمز المكتوب تحت QR',req:1}],onSave:v=>{handleCode(v.c);return false}});

