// خدمة إشعارات «بيتي»: ترسل إشعارات الأسرة فوراً، وملخصاً صباحياً بالمهام، وتصعيد البلاغات العاجلة.
// تحتاج خطة Firebase Blaze (الاستخدام العائلي ضمن الحد المجاني عادةً).
const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const admin = require('firebase-admin');

admin.initializeApp();
const db = admin.firestore();

// يجب أن تطابق موقع قاعدة Firestore التي اخترتها (مثل me-central1 للدوحة، أو eur3/nam5 للمواقع المتعددة)
const REGION = process.env.FN_REGION || 'me-central1';
const TZ = 'Asia/Muscat';

const todayStr = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());

async function sendTo(memberDocs, title, body, href, type) {
  const tokens = [], owner = {};
  for (const m of memberDocs) {
    if (!m || !m.exists) continue;
    const d = m.data();
    if (d.active === false || d.archived) continue;
    if (type && (d.mute || []).includes(type)) continue;
    for (const t of d.tokens || []) { tokens.push(t); owner[t] = m.ref; }
  }
  if (!tokens.length) return;
  const res = await admin.messaging().sendEachForMulticast({
    tokens,
    notification: { title, body },
    data: { href: href || 'today' },
    android: { priority: 'high', notification: { color: '#0e3b43' } },
    webpush: { notification: { icon: 'icons/icon-192.png', dir: 'rtl', lang: 'ar' } }
  });
  // حذف الأجهزة التي لم تعد مسجلة
  const dead = [];
  res.responses.forEach((r, i) => {
    const c = r.error && r.error.code;
    if (c === 'messaging/registration-token-not-registered' || c === 'messaging/invalid-registration-token') dead.push(tokens[i]);
  });
  for (const t of dead) await owner[t].update({ tokens: admin.firestore.FieldValue.arrayRemove(t) });
}

// كل إشعار يُنشأ داخل التطبيق يُرسل فوراً إلى جوالات المستلمين
exports.pushNotif = onDocumentCreated({ document: 'notifs/{id}', region: REGION }, async (ev) => {
  const n = ev.data && ev.data.data();
  if (!n || !Array.isArray(n.to) || !n.to.length) return;
  const home = await db.doc('homes/' + n.homeId).get();
  const urgent = String(n.text || '').startsWith('⚠');
  const members = await db.getAll(...n.to.slice(0, 50).map(id => db.doc('members/' + id)));
  await sendTo(members, home.exists ? home.data().name : 'بيتي', String(n.text || ''), n.href, urgent ? null : n.type);
});

// ملخص صباحي الساعة ٧:٠٠ بتوقيت مسقط + تصعيد البلاغات العاجلة غير المستجاب لها
exports.morningSummary = onSchedule({ schedule: '0 7 * * *', timeZone: TZ, region: REGION }, async () => {
  const today = todayStr();
  const homes = await db.collection('homes').get();
  for (const h of homes.docs) {
    if (h.data().archived) continue;
    const [tasks, members, issues] = await Promise.all([
      db.collection('tasks').where('homeId', '==', h.id).get(),
      db.collection('members').where('homeId', '==', h.id).get(),
      db.collection('issues').where('homeId', '==', h.id).get()
    ]);
    const live = tasks.docs.map(d => d.data()).filter(t => !t.archived && !t.paused);
    for (const m of members.docs) {
      const md = m.data();
      if (md.pending || md.archived || md.active === false || (md.mute || []).includes('task')) continue;
      const mine = live.filter(t => t.who === m.id);
      const due = mine.filter(t => t.due === today).length, late = mine.filter(t => t.due < today).length;
      if (!due && !late) continue;
      const parts = [];
      if (due) parts.push('مهام اليوم: ' + due);
      if (late) parts.push('متأخرة: ' + late);
      await sendTo([m], 'صباح الخير · ' + h.data().name, parts.join(' · '), 'mine');
    }
    // تصعيد: بلاغ عاجل مضى عليه أكثر من ١٢ ساعة دون أي إجراء
    const cutoff = new Date(Date.now() - 12 * 3600e3).toISOString();
    const stale = issues.docs.map(d => ({ id: d.id, ...d.data() })).filter(i =>
      i.priority === 'urgent' && !['closed', 'cancelled'].includes(i.status) && !i.firstAct && !i.archived && i.createdAt < cutoff);
    if (stale.length) {
      const admins = members.docs.filter(m => ['owner', 'super'].includes(m.data().roleId));
      await sendTo(admins, '⚠ ' + h.data().name, stale.length + ' بلاغ عاجل بلا استجابة: ' + stale[0].title, 'issues');
    }
  }
});

/* ---------- اختياري: رقم واتساب للبيت (WhatsApp Cloud API) ----------
   أي فرد يرسل رسالة نصية أو صوتية لرقم البيت → تُفهم بالذكاء الاصطناعي وتُسجل بلاغاً أو عملاً أو مصروفاً.
   الإعدادات في ملف functions/.env:  WA_TOKEN, WA_PHONE_ID, WA_VERIFY, GEMINI_KEY (و GEMINI_MODEL اختياري) */
const { onRequest } = require('firebase-functions/v2/https');
const GRAPH = 'https://graph.facebook.com/v21.0/';
const digits = s => String(s || '').replace(/\D/g, '');
async function waSend(to, body) {
  await fetch(GRAPH + process.env.WA_PHONE_ID + '/messages', { method: 'POST', headers: { Authorization: 'Bearer ' + process.env.WA_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body } }) }).catch(() => {});
}
async function waMedia(id) {
  const m = await (await fetch(GRAPH + id, { headers: { Authorization: 'Bearer ' + process.env.WA_TOKEN } })).json();
  const r = await fetch(m.url, { headers: { Authorization: 'Bearer ' + process.env.WA_TOKEN } });
  return { data: Buffer.from(await r.arrayBuffer()).toString('base64'), mime: (m.mime_type || 'audio/ogg').split(';')[0] };
}
async function gemParse(text, media, secs, items, people) {
  const parts = [{ text: `أنت مساعد تطبيق إدارة منزل. ${media ? 'استمع للرسالة الصوتية وافهمها.' : 'افهم الرسالة.'} أجب بـ JSON فقط:
type: issue لعطل، task لعمل مطلوب، buy لشراء، expense لمبلغ صُرف. title عنوان عربي قصير. details. transcript. priority: urgent|high|mid|low.
section من ${JSON.stringify(secs)} أو "". item من ${JSON.stringify(items)} أو "". assignee من ${JSON.stringify(people)} أو "". amount رقم أو null.
${text ? 'الرسالة: ' + text : ''}` }];
  if (media) parts.push({ inline_data: { mime_type: media.mime, data: media.data } });
  const model = process.env.GEMINI_MODEL || 'gemini-flash-latest';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_KEY },
    body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } }) });
  const j = await r.json();
  const t = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
  return JSON.parse(t.match(/\{[\s\S]*\}/)[0]);
}
exports.whatsapp = onRequest({ region: REGION }, async (req, res) => {
  if (req.method === 'GET') { return req.query['hub.verify_token'] === process.env.WA_VERIFY ? res.send(req.query['hub.challenge']) : res.sendStatus(403); }
  try {
    const msgs = req.body?.entry?.[0]?.changes?.[0]?.value?.messages || [];
    for (const m of msgs) {
      const from = digits(m.from);
      const mem = (await db.collection('members').get()).docs.find(d => { const p = digits(d.data().phone); return p && p.length >= 8 && from.endsWith(p.slice(-8)) && !d.data().pending && !d.data().archived && d.data().active !== false; });
      if (!mem) { await waSend(m.from, 'رقمك غير مسجل في تطبيق بيتي. اطلب من مدير المنزل إضافة رقمك في ملفك.'); continue; }
      const md = mem.data(), hid = md.homeId, home = (await db.doc('homes/' + hid).get()).data() || {};
      const [secs, items, ppl] = await Promise.all(['sections', 'items', 'members'].map(c => db.collection(c).where('homeId', '==', hid).get()));
      let media = null, text = m.text?.body || m.image?.caption || '';
      if (m.type === 'audio' || m.type === 'voice') media = await waMedia(m.audio?.id || m.voice?.id);
      if (!text && !media) { await waSend(m.from, 'أرسل رسالة نصية أو صوتية تصف المشكلة أو العمل.'); continue; }
      const live = q => q.docs.map(d => ({ id: d.id, ...d.data() })).filter(x => !x.archived && !x.pending);
      const S = live(secs), I = live(items), Pp = live(ppl);
      const r = await gemParse(text, media, S.map(s => s.name), I.map(i => i.name), Pp.map(p => p.name));
      const sec = S.find(s => s.name === r.section), it = I.find(i => i.name === r.item), who = Pp.find(p => p.name === r.assignee);
      const now = new Date().toISOString(), review = home.waReview !== false;
      const base = { homeId: hid, createdAt: now, updatedAt: now, updatedBy: mem.id, src: 'واتساب', review };
      let ref, label;
      if (r.type === 'expense') { ref = db.collection('expenses').doc(); label = 'مصروف'; await ref.set({ ...base, title: r.title, amount: Math.round((+r.amount || 0) * 10 ** (home.dec ?? 3)), date: now.slice(0, 10), cat: 'other', payer: mem.id, method: 'cash', notes: r.details || '', status: review ? 'pending' : 'approved' }); }
      else if (r.type === 'task' || r.type === 'buy') { ref = db.collection('tasks').doc(); label = r.type === 'buy' ? 'قائمة شراء' : 'عمل'; await ref.set({ ...base, name: r.title, kind: r.type === 'buy' ? 'buy' : 'other', freq: 'o', every: 1, start: now.slice(0, 10), due: now.slice(0, 10), base: 'actual', remind: 0, who: who?.id || '', secId: sec?.id || '', desc: r.details || '', checklist: [], history: [], createdByM: mem.id }); }
      else { ref = db.collection('issues').doc(); label = 'بلاغ'; await ref.set({ ...base, title: r.title, notes: [r.details, r.transcript ? '«' + r.transcript + '»' : ''].filter(Boolean).join('\n'), priority: ['urgent', 'high', 'mid', 'low'].includes(r.priority) ? r.priority : 'mid', secId: sec?.id || it?.secId || '', itemId: it?.id || '', status: who ? 'assigned' : 'new', who: who?.id || '', side: 'internal', reportedBy: mem.id, comments: [], log: [{ at: now, by: mem.id, text: 'تم التسجيل من الواتساب' }] }); }
      const admins = Pp.filter(p => ['owner', 'super'].includes(p.roleId)).map(p => p.id);
      await db.collection('notifs').add({ homeId: hid, to: admins.filter(a => a !== mem.id), text: (review ? 'بانتظار موافقتك: ' : '') + label + ' من الواتساب: ' + r.title, href: (label === 'بلاغ' ? 'issue-' : label === 'مصروف' ? 'money' : 'task-') + (label === 'مصروف' ? '' : ref.id), type: review ? 'approval' : 'issue', at: now, readBy: [], createdAt: now, updatedAt: now });
      await waSend(m.from, `✓ سُجّل ${label}: ${r.title}${review ? '\n(بانتظار موافقة المدير)' : ''}`);
    }
  } catch (e) { console.error(e); }
  res.sendStatus(200);
});
