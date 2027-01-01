/* node tests/words.cjs URL ar|fr [out.json]: walks through the interface in that language and lists what is still in English. */
const { chromium } = require('playwright'), fs = require('fs'); const [, , url, lang = 'fr', out] = process.argv;
const form = k => new RegExp('^' + k.split('{}').map(x => x.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&')).join('(.+?)') + '$', 's');
(async () => {
  const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] }), p = await b.newPage({ viewport: { width: 1440, height: 900 } }); p.setDefaultTimeout(6000); p.on('pageerror', e => console.log('page error', e.message, (e.stack || '').split('\n').slice(1, 5).join(' '))); await p.goto(url); await p.waitForFunction(() => window.amadal?.get().ready);
  await p.evaluate(async l => { await amadal.speak(l); window.MISS = amadal.untold(); }, lang);
  const w = (ms = 120) => p.waitForTimeout(ms), all = async sel => { const n = (await p.$$(sel)).length; for (let i = 0; i < n; i++) { const e = (await p.$$(sel))[i]; if (e) { await e.click({ force: true }).catch(() => {}); await w(90); } } };
  await w(400); await all('.tcats button'); await p.click('.tfirst .quiet'); await w(); await p.click('.tcats button:nth-child(1)');
  for (const n of [2, 3]) { await p.hover(`.tcard:nth-child(${n})`); await p.click(`.tcard:nth-child(${n}) .tacts button:nth-child(3)`); }
  await p.click('.tray .gold'); await w(300); await p.keyboard.press('Escape'); await w(); await p.click('.tray .ico');
  await p.click('.tcats button:nth-child(1)'); await w(); for (const n of [1, 15, 30, 41]) { await p.focus(`.tcard:nth-child(${n}) .tgo`); await p.keyboard.press('Space'); await w(250); await p.keyboard.press('Escape'); await w(); }
  await p.click('.tcard:nth-child(1) .tgo'); await w(200);
  await p.evaluate(async () => { const D = amadal.D, a = D.scene('Q1'), c = D.scene('Q2'); a.layers = [D.highlight('mar', 'Q1', 0, 8), D.label(0, 20, 'Q2', 0, 8), D.marker(0, 20, 'Q3', 0, 8), D.route([{ lng: 0, lat: 20, name: 'Q4' }, { lng: 20, lat: 30, name: 'Q5' }], 0, 8), D.panel('legend', 0, 8, {}), D.panel('date', 0, 8, {}), D.imageLayer(0, 20, '', 1, 'Q6', 0, 8), D.links([{ a: [0, 0], b: [9, 9] }], 'Q7', 0, 8, {})]; const pr = D.project('Q8', [a, c]); amadal.set({ project: pr, sceneId: a.id, screen: 'studio', playing: false, past: [], future: [] }); });
  await w(500);
  for (const t of ['places', 'journey', 'moves', 'compose', 'story', 'elements', 'style']) { await p.evaluate(t => amadal.set({ tab: t }), t); await w(250); if (t === 'moves') await all('.lcats button'); else await all('.side details > summary'); }
  const ids = await p.evaluate(() => amadal.curScene().layers.map(l => l.id));
  for (const id of ids) { await p.evaluate(id => amadal.set({ sel: { kind: 'layer', id }, picked: [id] }), id); await w(200); await all('aside [aria-expanded="false"]'); await w(100); }
  for (const k of ['camera', 'scene']) { await p.evaluate(k => amadal.set({ sel: { kind: k }, picked: [] }), k); await w(200); await all('aside [aria-expanded="false"]'); }
  await p.evaluate(() => { amadal.store.runMove('orbital'); amadal.set({ playing: false, playFilm: false }); }); await w(300);
  await p.evaluate(() => { const s = amadal.get(); amadal.set({ sel: { kind: 'scene' }, sceneId: s.project.scenes[1].id }); }); await w(300); await p.evaluate(() => { const s = amadal.get(); amadal.set({ sceneId: s.project.scenes[0].id }); }); await w(200);
  for (const s of ['.bar', '.strip .card', '.lab']) { const e = await p.$(s); if (e) { await e.click({ button: 'right', force: true }).catch(() => {}); await w(200); await p.keyboard.press('Escape'); await w(80); } }
  for (const d of ['help', 'open', 'saveas', 'export']) { await p.evaluate(d => amadal.set({ dialog: d }), d); await w(d === 'export' ? 1200 : 300); if (d === 'export') await all('dialog [role=tab], dialog [role=radio], dialog summary'); await p.keyboard.press('Escape'); await p.evaluate(() => amadal.set({ dialog: null })); await w(150); }
  await p.evaluate(() => amadal.set({ graph: 'value' })); await w(200); await p.evaluate(() => amadal.set({ graph: 'off', quick: true })); await w(300);
  const names = await p.evaluate(async () => { const K = await amadal.catalog(), F = await amadal.families(), C = await amadal.compose(); return { templates: K.CATALOG.flatMap(t => [t.name, t.note, ...t.ask.map(a => a.label), t.honest]), shelves: K.COLLECTIONS.map(c => c.name), library: F.FACTS.map(f => f.name), families: F.FACTS.map(f => f.family), telling: C.PROFILES.flatMap(p => [p.name, p.note]), rest: [...C.EXITS.map(x => x[1]), ...Object.values(C.AIR).map(a => a.name), ...C.SLOTS.map(s => s[1]), ...amadal.PRESETS.flatMap(s => [s.name, s.note, s.needs])] }; });
  const W = JSON.parse(fs.readFileSync(`src/say/${lang}.json`)), miss = await p.evaluate(() => [...window.MISS]), forms = Object.keys(W).filter(k => k.includes('{}')).map(form), told = k => k in W || forms.some(f => f.test(k)), seen = new Set(Object.values(names).flat());
  const notes = await p.evaluate(async () => (await amadal.families()).FACTS.map(f => f.note)), res = { ui: miss.filter(k => !seen.has(k) && !notes.includes(k) && !told(k) && !/^Q\d/.test(k)) }; for (const [k, l] of Object.entries(names)) res[k] = [...new Set(l)].filter(x => x && !told(x));
  if (out) fs.writeFileSync(out, JSON.stringify(res)); console.log(lang, Object.entries(res).map(([k, l]) => `${k} ${l.length}`).join(', '), 'not translated'); await b.close();
})().catch(e => { console.log('stopped', e.message.slice(0, 400)); process.exit(1); });
