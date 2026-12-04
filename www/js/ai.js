/* ================= v2 AI: free Google Gemini by default, Claude optional ================= */
const lsGet=k=>{try{return localStorage.getItem(k)||''}catch(_){return ''}},lsSet=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(_){}};
const AIPROV=()=>lsGet('bayt-aiprov')||H()?.aiProv||'gemini';
const GKEY=()=>lsGet('bayt-gkey')||H()?.gKey||'';
function aiReady(){return !!H()&&H().ai!==false&&(AIPROV()==='claude'?!!AIK():!!GKEY())}
function aiErr(e){const c=e&&e.code;return c==='no_key'?L('فعّل الذكاء الاصطناعي من الإعدادات (مجاني مع Gemini)','Turn on AI in Settings (free with Gemini)'):c==='bad_key'?L('مفتاح الذكاء الاصطناعي غير صحيح','The AI key is not valid'):c==='rate_limited'?L('تجاوزت الحد المجاني المؤقت، حاول بعد دقيقة','Free limit reached, try again in a minute'):c==='region'?L('Gemini غير متاح في منطقتك، جرّب Claude','Gemini is not available in your region, try Claude'):c==='credit'?L('رصيد حساب Claude غير كافٍ','Not enough Claude credit'):c==='net'?L('تحقق من الاتصال بالإنترنت','Check your internet connection'):c==='cancel'?L('أُلغي','Cancelled'):(e&&e.message)||L('تعذر الحصول على إجابة','Could not get an answer')}

/* pick the newest Flash model this key can use (model names change often) */
async function gemModels(key){const c=lsGet('bayt-gmodels');if(c){try{const o=JSON.parse(c);if(Date.now()-o.at<5*864e5&&o.k===key.slice(-6)&&o.m.length)return o.m}catch(_){}}
  let list=[];try{const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200',{headers:{'x-goog-api-key':key.trim()}});if(r.status===400||r.status===401||r.status===403){const j=await r.json().catch(()=>({}));throw{code:/location|region/i.test(j.error?.message||'')?'region':'bad_key'}}
    const j=await r.json();list=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name.replace('models/',''))}catch(e){if(e&&e.code)throw e;throw{code:'net'}}
  const ver=n=>{const m=n.match(/gemini-(\d+(?:\.\d+)?)/);return m?+m[1]:0};
  const ok=n=>/flash/.test(n)&&!/image|live|tts|audio|embed|thinking-exp|learnlm|8b/.test(n);
  const ranked=list.filter(ok).sort((a,b)=>{const pa=/preview|exp/.test(a)?1:0,pb=/preview|exp/.test(b)?1:0;const la=/lite/.test(a)?1:0,lb=/lite/.test(b)?1:0;return (pa-pb)||(ver(b)-ver(a))||(la-lb)||a.localeCompare(b)});
  const m=[...new Set(['gemini-flash-latest','gemini-flash-lite-latest',...ranked])].slice(0,7);lsSet('bayt-gmodels',JSON.stringify({at:Date.now(),k:key.slice(-6),m}));return m}
const blob64=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(b)});
async function gemCall(contents,o){const key=GKEY();if(!key)throw{code:'no_key'};const all=await gemModels(key);let lastErr=null;
  /* the model that answered last time goes first; models that were busy in the last 10 minutes go last */
  let ok='',bz={};try{ok=localStorage.getItem('bayt-gok')||'';bz=JSON.parse(localStorage.getItem('bayt-gbusy')||'{}')}catch(_){}const now=Date.now();
  const models=[...new Set([ok,...all].filter(Boolean))].sort((a,b)=>((bz[a]||0)>now?1:0)-((bz[b]||0)>now?1:0));
  for(const m of models){let r;try{r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':key.trim()},
      body:JSON.stringify({contents,generationConfig:{temperature:.2,maxOutputTokens:o.max||2048,...(o.json?{responseMimeType:'application/json'}:{})}})})}catch(_){throw{code:'net'}}
    if(r.ok){try{localStorage.setItem('bayt-gok',m)}catch(_){}const j=await r.json();const t=(j.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('');if(!t&&j.promptFeedback?.blockReason)throw{message:L('رفض النموذج الطلب','The model declined the request')};return t}
    const j=await r.json().catch(()=>({}));const msg=j.error?.message||'';
    if((r.status===400&&/API key/i.test(msg))||r.status===401)throw{code:'bad_key'};if(/location is not supported|region/i.test(msg))throw{code:'region'};
    const busy=r.status>=500||/high demand|overloaded|unavailable|try again later/i.test(msg);if(busy||r.status===429){bz[m]=now+10*60e3;try{localStorage.setItem('bayt-gbusy',JSON.stringify(bz))}catch(_){}}
    lastErr=busy?{message:L('خدمة Gemini مزدحمة الآن، حاول بعد دقيقة','Gemini is busy right now, try again in a minute')}:r.status===429?{code:'rate_limited'}:{message:msg};if(busy||r.status===404||r.status===429||/limit: 0|not found|not supported for generateContent/i.test(msg)){continue}throw lastErr}
  if(!o._again&&lastErr&&lastErr.message){await new Promise(z=>setTimeout(z,2500));return gemCall(contents,{...o,_again:1})}
  throw lastErr||{code:'rate_limited'}}
/* one entry point for every AI feature */
async function aiAsk(prompt,o){o=o||{};if(H()?.ai===false)throw{message:L('المزايا الذكية معطلة من إعدادات المنزل','AI is turned off for this home')};
  if(o.sensitive&&AIPROV()==='gemini'&&!(await privacyOk()))throw{code:'cancel'};
  if(AIPROV()==='claude'){const r=await claudeCall([{role:'user',content:prompt+(o.json?'\n\nأجب بكائن JSON صالح فقط.':'')}],{images:o.images,max:o.max||1600});return r.text}
  const parts=[{text:prompt}];for(const b of o.images||[])parts.push({inline_data:{mime_type:b.type&&/^image\//.test(b.type)?b.type:'image/jpeg',data:await blob64(b)}});
  if(o.audio)parts.push({inline_data:{mime_type:'audio/wav',data:await blob64(o.audio)}});
  return gemCall(o.history?[...o.history,{role:'user',parts}]:[{role:'user',parts}],o)}
async function aiJSONv2(prompt,o){const t=await aiAsk(prompt,{...(o||{}),json:true});const m=String(t).match(/[\[{][\s\S]*[\]}]/);if(!m)throw{message:L('لم أفهم المحتوى، جرّب مرة ثانية','Could not understand, please try again')};return JSON.parse(m[0])}
/* keep every older AI feature working through the new provider */
SAMPLE=function(input,o){o=o||{};if(AIPROV()==='claude')return claudeCall(typeof input==='string'?[{role:'user',content:input}]:input,o);
  if(typeof input==='string')return aiAsk(input,{images:o.images}).then(t=>{o.onText&&o.onText({text:t});return{text:t}});
  const hist=input.slice(0,-1).map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.content}]}));return aiAsk(input[input.length-1].content,{history:hist}).then(t=>{o.onText&&o.onText({text:t});return{text:t}})};
SAMPLE.json=(p,o)=>aiJSONv2(p,{images:(o||{}).images});
function privacyOk(){if(lsGet('bayt-privok'))return Promise.resolve(true);return new Promise(res=>{modal(L('تنبيه خصوصية','Privacy notice'),`<div class="fm"><p>${L('ستُرسل صورة الوثيقة إلى Google Gemini (النسخة المجانية). في النسخة المجانية قد تستخدم Google المحتوى لتحسين خدماتها وقد يطّلع عليه مراجعون.','The document photo will be sent to Google Gemini (free tier). On the free tier Google may use the content to improve its services, and human reviewers may see it.')}</p><p class="note">${L('البديل: اكتب بيانات الوثيقة يدوياً، أو استخدم Claude من الإعدادات.','Alternative: type the details yourself, or switch to Claude in Settings.')}</p><label class="ck"><input type="checkbox" id="pvk"> ${L('لا تسألني مرة ثانية','Don\'t ask again')}</label><div class="btns"><button class="btn" id="pvy">${L('متابعة','Continue')}</button><button class="btn ghost" id="pvn">${L('سأكتبها يدوياً','I\'ll type it')}</button></div></div>`);
  $('#pvy').onclick=()=>{if($('#pvk').checked)lsSet('bayt-privok','1');closeModal();res(true)};$('#pvn').onclick=()=>{closeModal();res(false)}})}
/* settings */
A.aiSetup=()=>{const adm=can('admin');openForm({title:L('الذكاء الاصطناعي','AI'),top:`<div class="note"><p style="margin-top:0">${L('يشغّل: البلاغ الصوتي الذكي، قراءة الفواتير، مسح البطاقات والجوازات، التعرف على الأجهزة، تصنيف رسائل البنك والواتساب، والمساعد.','Powers: smart voice reports, invoice reading, ID/passport scanning, device recognition, bank/WhatsApp message sorting, and the assistant.')}</p>
  <p><b>${L('مجاناً مع Google Gemini','Free with Google Gemini')}:</b> ${L('افتح','open')} <b dir="ltr">aistudio.google.com/apikey</b> ${L('بحساب Gmail، اضغط Create API key وانسخه هنا. بدون بطاقة.','with your Gmail, press Create API key and paste it here. No card needed.')}</p></div>`,
  fields:[{k:'prov',label:L('المزوّد','Provider'),type:'select',options:[['gemini',L('Google Gemini (مجاني، موصى به)','Google Gemini (free, recommended)')],['claude',L('Claude (مدفوع، لا يُستخدم للتدريب)','Claude (paid, not used for training)')]]},{k:'gkey',label:L('مفتاح Gemini','Gemini key'),type:'password',ph:'AQ.… / AIza…'},{k:'ckey',label:L('مفتاح Claude (اختياري)','Claude key (optional)'),type:'password',ph:'sk-ant-…'},adm&&{k:'share',label:L('مشاركة المفتاح مع أفراد المنزل','Share the key with household members'),type:'check'},adm&&{k:'on',label:L('تفعيل المزايا الذكية في هذا المنزل','Enable AI for this home'),type:'check'}],
  data:{prov:AIPROV(),gkey:lsGet('bayt-gkey'),ckey:lsGet('bayt-aikey'),share:!!(H().gKey||H().aiKey),on:H().ai!==false},submit:L('حفظ واختبار','Save & test'),
  onSave:async v=>{lsSet('bayt-aiprov',v.prov);lsSet('bayt-gkey',v.gkey);lsSet('bayt-aikey',v.ckey);lsSet('bayt-gmodels','');
    if(adm)upd('homes',H().id,{aiProv:v.prov,gKey:v.share?(v.gkey||H().gKey||''):'',aiKey:v.share?(v.ckey||H().aiKey||''):'',ai:!!v.on},'إعداد الذكاء الاصطناعي');
    if(aiReady()){toast(L('جاري الاختبار…','Testing…'));try{await aiAsk(L('قل: جاهز','Say: ready'),{max:20});toast(L('✓ الذكاء الاصطناعي يعمل','✓ AI is working'))}catch(e){toast(aiErr(e));return false}}}})};

/* ---------- voice recording that works everywhere (Android app included): record → 16 kHz WAV ---------- */
let REC=null;
async function recStart(){if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw{message:L('التسجيل الصوتي غير مدعوم في هذا الجهاز','Voice recording is not supported on this device')};
  const stream=await navigator.mediaDevices.getUserMedia({audio:true}).catch(()=>{throw{message:L('اسمح للتطبيق باستخدام الميكروفون','Allow microphone access')}});
  const mr=new MediaRecorder(stream);const chunks=[];mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);mr.start();REC={mr,stream,chunks,t0:Date.now()};return REC}
async function recStop(){if(!REC)return null;const {mr,stream,chunks}=REC;REC=null;await new Promise(r=>{mr.onstop=r;mr.stop()});stream.getTracks().forEach(t=>t.stop());const b=new Blob(chunks,{type:mr.mimeType||'audio/webm'});return toWav(b)}
async function toWav(blob){const AC=window.AudioContext||window.webkitAudioContext;const ac=new AC();const buf=await ac.decodeAudioData(await blob.arrayBuffer());ac.close&&ac.close();
  const rate=16000,len=Math.ceil(buf.duration*rate);const off=new OfflineAudioContext(1,len,rate);const src=off.createBufferSource();src.buffer=buf;src.connect(off.destination);src.start();const out=await off.startRendering();const d=out.getChannelData(0);
  const ab=new ArrayBuffer(44+d.length*2),v=new DataView(ab);const w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};w(0,'RIFF');v.setUint32(4,36+d.length*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,d.length*2,true);
  for(let i=0;i<d.length;i++){const s=Math.max(-1,Math.min(1,d[i]));v.setInt16(44+i*2,s<0?s*32768:s*32767,true)}return new Blob([ab],{type:'audio/wav'})}
