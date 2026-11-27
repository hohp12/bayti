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
