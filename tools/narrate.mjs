// קריינות מוקלטת מראש (ElevenLabs). רץ רק על המחשב של המפתח; האתר מקבל קובצי MP3 סטטיים בלבד.
// המפתח נקרא רק מ־process.env.ELEVENLABS_API_KEY. אסור להדפיס אותו, לכתוב אותו לקובץ או ללוג.
//   node tools/narrate.mjs models                 מודלים שתומכים בעברית
//   node tools/narrate.mjs voices                 קולות זמינים בחשבון
//   node tools/narrate.mjs samples <dir> <id>...  דוגמת קול קצרה לכל קול (חוסך קרדיטים: טקסט אחד קצר)
// ב־PowerShell, כשהמשתנה מוגדר ברמת המשתמש בלבד:
//   $env:ELEVENLABS_API_KEY=[Environment]::GetEnvironmentVariable('ELEVENLABS_API_KEY','User'); node tools/narrate.mjs models
//   node tools/narrate.mjs build <boardId> [--dry]  קריינות ללוח (רק קטעים חדשים או שהשתנו)
import { writeFileSync, mkdirSync, readFileSync, readdirSync, existsSync, unlinkSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

export const MODEL = 'eleven_v4';
export const VOICE = 'nPczCjzI2devNBz1zQrb';   // Brian (נבחר אחרי דוגמאות הקול)
const SETTINGS = { stability: 0.5, similarity_boost: 0.75 };
const API = 'https://api.elevenlabs.io';

// מילון הגייה: מחליפים לפני השליחה (כינוי, לא שינוי של טקסט האתר)
export const LEXICON = {
  'אפסילון': 'אֶפְּסִילוֹן',
  "סנדוויץ'": "סֶנְדְּוִויץ'",
  'לופיטל': 'לוֹפִּיטָל',
  'אינפימום': 'אִינְפִימוּם',
  'סופרימום': 'סוּפְּרִימוּם',
};
export const applyLexicon = t => Object.entries(LEXICON).reduce((s, [w, say]) => s.split(w).join(say), t);

const SAMPLE = `נִסְתַּכֵּל רֶגַע עַל הַבִּיטּוּי. יֵשׁ כָּאן שׁוֹרֶשׁ, פָּחוֹת אֶן.
שְׁנֵי הַחֲלָקִים גְּדֵלִים בְּלִי גְּבוּל, וְאִי אֶפְשָׁר פָּשׁוּט לְחַסֵּר אֵינְסוֹף מֵאֵינְסוֹף.
אָז מָה עוֹשִׂים? כּוֹפְלִים וּמְחַלְּקִים בַּצָּמוּד. כָּךְ הַשּׁוֹרֶשׁ נֶעֱלָם מֵהַמּוֹנֶה.
בַּתַּרְגִּיל הַבָּא נִשְׁתַּמֵּשׁ בְּמִשְׁפַּט הסנדוויץ', וּבְהוֹכָחָה לְפִי הַגְדָּרָה נִבְחַר אפסילון.`;

function key() {
  const k = process.env.ELEVENLABS_API_KEY;
  if (!k) { console.error('ELEVENLABS_API_KEY לא מוגדר בתהליך הזה.'); process.exit(2); }
  return k;
}
async function api(path, opts = {}) {
  const r = await fetch(API + path, { ...opts, headers: { 'xi-api-key': key(), ...(opts.body ? { 'content-type': 'application/json' } : {}), ...opts.headers } });
  if (!r.ok) { console.error(`${path}: HTTP ${r.status} ${(await r.text()).slice(0, 300)}`); process.exit(1); }
  return r;
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'models') {
  const ms = await (await api('/v1/models')).json();
  for (const m of ms) if (m.can_do_text_to_speech && m.languages?.some(l => l.language_id === 'he'))
    console.log(m.model_id.padEnd(26), m.name, '| cost x', m.model_rates?.character_cost_multiplier ?? '?', '| max chars', m.maximum_text_length_per_request);
} else if (cmd === 'voices') {
  const { voices } = await (await api('/v2/voices?page_size=100')).json();
  for (const v of voices) console.log(v.voice_id, '|', v.name, '|', v.category, '|', Object.values(v.labels || {}).join(', '), '|', (v.verified_languages || []).map(l => l.language).join(','));
} else if (cmd === 'samples') {
  const [dir, ...ids] = args;
  mkdirSync(dir, { recursive: true });
  const text = applyLexicon(SAMPLE);
  console.log(`תווים לדוגמה: ${text.length} × ${ids.length} קולות`);
  for (const id of ids) {
    const r = await api(`/v1/text-to-speech/${id}?output_format=mp3_44100_128`, { method: 'POST', body: JSON.stringify({ text, model_id: MODEL, language_code: 'he' }) });
    const f = join(dir, `sample-${id}.mp3`);
    writeFileSync(f, Buffer.from(await r.arrayBuffer()));
    console.log('נכתב', f);
  }
} else if (cmd === 'build') {
  // build <boardId> [--dry]: קובץ לכל צעד שיש לו say. שם הקובץ כולל גיבוב של הטקסט, הקול, המודל וההגדרות,
  // ולכן קובץ קיים לא נוצר שוב, וצעד שהשתנה מקבל קובץ חדש.
  const [id, flag] = args, dry = flag === '--dry';
  const { BOARDS } = await import('../js/data/seq-limits.js');
  const ex = BOARDS.find(b => b.id === id);
  if (!ex) { console.error('אין לוח ' + id + '. קיימים: ' + BOARDS.map(b => b.id).join(', ')); process.exit(2); }
  const root = new URL('../audio/', import.meta.url), dir = new URL(id + '/', root);
  const mfUrl = new URL('manifest.json', root);
  const manifest = existsSync(mfUrl) ? JSON.parse(readFileSync(mfUrl, 'utf8')) : {};
  const files = [], todo = [];
  ex.steps.forEach((st, i) => {
    if (!st.say) { files.push(null); return; }
    const text = applyLexicon(st.say);
    const hash = createHash('sha256').update(JSON.stringify({ text, VOICE, MODEL, SETTINGS })).digest('hex').slice(0, 12);
    const name = `${i + 1}-${hash}.mp3`;
    files.push(`${id}/${name}`);
    if (!existsSync(new URL(name, dir))) todo.push({ name, text });
  });
  console.log(`${files.filter(Boolean).length} קטעים, לייצור ${todo.length}, תווים ${todo.reduce((s, x) => s + x.text.length, 0)}`);
  if (dry) process.exit(0);
  mkdirSync(dir, { recursive: true });
  for (const { name, text } of todo) {
    const r = await api(`/v1/text-to-speech/${VOICE}?output_format=mp3_44100_128`, { method: 'POST', body: JSON.stringify({ text, model_id: MODEL, language_code: 'he', voice_settings: SETTINGS }) });
    writeFileSync(new URL(name, dir), Buffer.from(await r.arrayBuffer()));
    console.log('נכתב', name);
  }
  // קבצים ישנים של הלוח הזה (שאינם ברשימה) נמחקים, כדי שלא יעלו לאתר
  for (const f of readdirSync(dir)) if (!files.includes(`${id}/${f}`)) { unlinkSync(new URL(f, dir)); console.log('נמחק ישן', f); }
  manifest[id] = files;
  writeFileSync(mfUrl, JSON.stringify(manifest, null, 1) + '\n');
} else if (cmd) { console.error('פקודה לא מוכרת: ' + cmd); process.exit(2); }
