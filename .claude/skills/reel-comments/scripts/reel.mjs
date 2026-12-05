// Watch Instagram Reels in the PostV window (Yandex, port 9222), analyse with Jev, post short comments.
// node reel.mjs cap            - current reel: 4 frames -> /tmp/postv/reel/strip.png, Jev scene check, author, caption, url
// node reel.mjs pick '<state>' '<json {a:"...",b:"..."}>'  - Jev picks the comment most likely to get likes
// node reel.mjs post "<text>"  - open comments of the current reel, post, verify it appears, log to /tmp/postv/reel-comments.jsonl
// node reel.mjs next           - close comments, go to the next reel
// node reel.mjs count          - how many comments are logged
import fs from 'fs';
import {execFileSync} from 'child_process';
import {createRequire} from 'module';
import {jev} from '../../post-v/scripts/jev.mjs';
const require = createRequire(new URL('../../../../package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const DIR = '/tmp/postv/reel', LOG = '/tmp/postv/reel-comments.jsonl';
fs.mkdirSync(DIR, {recursive: true});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const logged = () => fs.existsSync(LOG) ? fs.readFileSync(LOG, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse) : [];
const [cmd, a, c] = process.argv.slice(2);
if (cmd == 'count') { console.log(logged().length); process.exit(0); }

const b = await puppeteer.connect({browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 60000});
const p = (await b.pages()).find(x => x.url().includes('instagram.com'));
await p.bringToFront();
const id = () => (p.url().match(/\/reels?\/([^/?]+)/) || [])[1];
// current reel = the <video> whose top is closest to the top of the viewport
const curVideo = () => p.evaluateHandle(() => [...document.querySelectorAll('video')]
  .map(v => [v, Math.abs(v.getBoundingClientRect().top)]).sort((x, y) => x[1] - y[1])[0]?.[0]);
const section = v => v.evaluate(v => { const q = v.getBoundingClientRect(); return {top: q.top, bottom: q.bottom, right: q.right}; });
async function clickLabel(label, box) {
  const r = await p.evaluate((label, box) => {
    const s = [...document.querySelectorAll(`svg[aria-label="${label}"]`)].map(s => s.getBoundingClientRect())
      .filter(q => q.width && q.top >= box.top - 5 && q.top <= box.bottom && q.left >= box.right - 5)[0];
    return s && [s.x + s.width / 2, s.y + s.height / 2];
  }, label, box);
  if (!r) return false; await p.mouse.click(r[0], r[1]); return true;
}
const panelOpen = () => p.evaluate(() => !!document.querySelector('input[placeholder^="Добавьте комментарий"]'));
async function closePanel() {
  if (!await panelOpen()) return;
  await p.evaluate(() => { const s = [...document.querySelectorAll('svg[aria-label="Закрыть"]')].filter(s => s.getClientRects().length).at(-1); (s?.closest('[role=button],button') || s)?.click(); });
  await sleep(800);
}

try {
  if (cmd == 'go') {
    // node reel.mjs go '<state>' '<json options>' : Jev picks, posts the winner, then next + cap (one call per reel)
    const opts = JSON.parse(c);
    const r = await jev(`${DIR}/strip.png`, {best: {type: 'choice', instructions: `Frames of an Instagram reel. Context: ${a}. Which comment would get the most likes under this reel: funniest, short, on point?`, criteria: opts}});
    console.log('jev pick', r.best.choice, JSON.stringify(r.best.probabilities));
    b.disconnect();
    const run = (...x) => { try { return execFileSync('node', [new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'), ...x], {encoding: 'utf8'}).trim(); } catch (e) { console.log((e.stdout || '').trim()); process.exit(e.status || 1); } };
    console.log(run('post', opts[r.best.choice]));
    console.log(run('next'));
    console.log(run('cap'));
    process.exit(0);
  }
  if (cmd == 'skip') {
    b.disconnect();
    const run = (...x) => execFileSync('node', [new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'), ...x], {encoding: 'utf8'}).trim();
    console.log(run('next')); console.log(run('cap')); process.exit(0);
  }
  if (cmd == 'cap') {
    await closePanel();
    const v = await curVideo();
    await v.evaluate(v => v.scrollIntoView({block: 'center'}));
    await v.evaluate(v => { v.muted = true; return v.play().catch(() => {}); });
    for (let i = 0; i < 40 && !(await v.evaluate(v => v.duration > 0 && v.readyState >= 2)); i++) await sleep(250);
    const dur = await v.evaluate(v => v.duration || 0);
    if (!dur) { console.log(JSON.stringify({id: id(), error: 'video did not load'})); process.exit(0); }
    const frames = [];
    for (const [i, k] of [0.12, 0.38, 0.62, 0.88].entries()) {
      await v.evaluate((v, t) => { v.pause(); v.currentTime = t; return new Promise(r => { v.addEventListener('seeked', r, {once: true}); setTimeout(r, 3000); }); }, dur * k);
      await sleep(400);
      const f = `${DIR}/f${i}.png`; await v.screenshot({path: f}); frames.push(f);
    }
    await v.evaluate(v => { v.loop = true; v.pause(); }); // paused: Instagram auto-advances when a reel ends
    execFileSync('python', ['-c', `import sys
from PIL import Image
ims=[Image.open(f) for f in sys.argv[2:]]
wide=ims[0].width>ims[0].height
w=512 if wide else 256; ims=[im.resize((w,int(im.height*w/im.width))) for im in ims]
h=max(i.height for i in ims)
o=Image.new('RGB',(w*2,max(h*2,400)) if wide else (w*4,max(h,400)),'white')
for n,im in enumerate(ims): o.paste(im,((n%2)*w,(n//2)*h) if wide else (w*n,0))
o.save(sys.argv[1])`, `${DIR}/strip.png`, ...frames]);
    const box = await section(v);
    const meta = await p.evaluate(box => {
      // text column to the left of the video, in the same reel section
      const els = [...document.querySelectorAll('a[href^="/"],span,div')].filter(e => { const q = e.getBoundingClientRect(); return q.width && q.top >= box.top - 5 && q.bottom <= box.bottom + 5 && q.right <= box.left + 5; });
      const user = els.find(e => e.tagName == 'A' && /^\/[\w.]+\/(reels\/)?$/.test(e.getAttribute('href')) && e.innerText.trim())?.innerText.trim();
      const text = [...new Set(els.map(e => e.innerText?.trim()).filter(Boolean))].sort((x, y) => y.length - x.length)[0] || '';
      const ad = els.some(e => /^(Реклама|Sponsored|Спонсорский)/.test(e.innerText?.trim() || ''));
      return {user, ad, caption: text.slice(0, 500)};
    }, {...box, left: (await v.evaluate(v => v.getBoundingClientRect().left))});
    const q = await jev(`${DIR}/strip.png`, {
      kind: {type: 'choice', instructions: 'These are 4 frames of one Instagram reel, left to right in time. What kind of reel is it?', criteria: {comedy_skit: 'comedy skit or meme', prank_stunt: 'prank, stunt or challenge', food: 'food or cooking', talking_head: 'person talking to camera', tutorial: 'tutorial, tips, marketing or business advice', music_dance: 'music, singing or dance', animals: 'animals or pets', sport: 'sport or fitness', travel_lifestyle: 'travel, cars, lifestyle, beauty', news_tragedy: 'news, accident, disaster, grief, violence or other sensitive topic', other: 'something else'}},
      funny: {type: 'score', instructions: 'How funny or absurd is this reel?', criteria: ['not funny', 'slightly', 'funny', 'very funny']},
      sensitive: {type: 'noul', instructions: 'Does this reel show tragedy, injury, grief, illness, a child in distress or other content where a joking comment would be inappropriate?'},
    });
    fs.writeFileSync(`${DIR}/current.txt`, id());
    const done = logged().some(x => x.id == id());
    console.log(JSON.stringify({id: id(), url: p.url(), dur: +dur.toFixed(1), ...meta, already_commented: done,
      kind: q.kind.choice, kind_p: +q.kind.confidence.toFixed(2), funny: +q.funny.score.toFixed(2), sensitive: +q.sensitive.noul.toFixed(2), strip: `${DIR}/strip.png`}));
  }
  else if (cmd == 'pick') {
    const r = await jev(`${DIR}/strip.png`, {best: {type: 'choice', instructions: `Frames of an Instagram reel. Context: ${a}. Which comment would get the most likes under this reel: funniest, short, on point?`, criteria: JSON.parse(c)}});
    console.log(JSON.stringify(r.best));
  }
  else if (cmd == 'post') {
    const text = a.trim().replace(/[.。]+$/, '');
    if (logged().some(x => x.id == id())) { console.log('already commented', id()); process.exit(2); }
    const want = fs.existsSync(`${DIR}/current.txt`) ? fs.readFileSync(`${DIR}/current.txt`, 'utf8').trim() : null;
    if (want && id() != want) { console.log(JSON.stringify({ok: false, err: `feed moved: analysed ${want}, now on ${id()} - run cap again`})); process.exit(4); }
    const v = await curVideo(); const box = await section(v);
    if (!await panelOpen() && !await clickLabel('Комментировать', box)) { console.log('no comment button'); process.exit(2); }
    for (let i = 0; i < 20 && !await panelOpen(); i++) await sleep(300);
    const inp = await p.$('input[placeholder^="Добавьте комментарий"]');
    if (!inp) { console.log('comment field not found (comments may be off)'); await p.keyboard.press('Escape'); process.exit(2); }
    await inp.click(); await sleep(300);
    await p.keyboard.type(text, {delay: 25 + Math.random() * 30});
    await sleep(500);
    await p.keyboard.press('Enter');
    let ok = false, err = '';
    for (let i = 0; i < 30 && !ok; i++) {
      await sleep(500);
      [ok, err] = await p.evaluate(t => {
        const body = document.body.innerText;
        const inp = document.querySelector('input[placeholder^="Добавьте комментарий"]');
        const posted = [...document.querySelectorAll('span')].some(s => s.innerText.trim() == t && !s.closest('input')) && (!inp || inp.value == '');
        const bad = (body.match(/(Попробуйте позже|Try Again Later|ограничи[а-я]+ [^\n]{0,80}|Не удалось опубликовать[^\n]*|Мы ограничиваем[^\n]*)/) || [])[0] || '';
        return [posted, bad];
      }, text);
      if (err) break;
    }
    await p.screenshot({path: `${DIR}/posted.png`});
    if (!ok) { console.log(JSON.stringify({ok: false, err, shot: `${DIR}/posted.png`})); process.exit(3); }
    const n = logged().length + 1;
    fs.appendFileSync(LOG, JSON.stringify({n, id: id(), url: p.url(), comment: text, at: new Date().toISOString()}) + '\n');
    console.log(JSON.stringify({ok: true, n, id: id()}));
    await closePanel();
  }
  else if (cmd == 'next') {
    await closePanel();
    const before = id();
    const v = await curVideo(); const box = await section(v);
    await v.evaluate(v => v.pause());
    // the down arrow on the right, else scroll by one reel
    const r = await p.evaluate(() => { const s = [...document.querySelectorAll('svg')].map(s => [s, s.getBoundingClientRect()]).filter(([s, q]) => q.width && q.left > innerWidth - 200 && q.top > innerHeight * 0.35 && q.top < innerHeight * 0.6).sort((x, y) => y[1].top - x[1].top)[0]; return s && [s[1].x + s[1].width / 2, s[1].y + s[1].height / 2]; });
    if (r) await p.mouse.click(r[0], r[1]); else await p.evaluate(h => scrollBy(0, h), box.bottom - box.top + 16);
    for (let i = 0; i < 20 && id() == before; i++) await sleep(300);
    for (const alt of ['key', 'scroll', 'key'])
      if (id() == before) {
        await closePanel(); await p.mouse.click(400, 400);
        if (alt == 'key') await p.keyboard.press('ArrowDown');
        else await p.evaluate(h => { const v = [...document.querySelectorAll('video')].map(v => [v, Math.abs(v.getBoundingClientRect().top)]).sort((x, y) => x[1] - y[1]); const i = v.findIndex(x => true); const nx = [...document.querySelectorAll('video')].find(x => x.getBoundingClientRect().top > 200); nx ? nx.scrollIntoView({block: 'center'}) : scrollBy(0, h); }, box.bottom - box.top + 16);
        for (let i = 0; i < 15 && id() == before; i++) await sleep(300);
      }
    await sleep(1200);
    console.log(id() == before ? 'still on ' + before : 'next ' + id());
  }
} finally { b.disconnect(); }
