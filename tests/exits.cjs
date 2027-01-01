/* Lists, for every template, what leaves before or at its end, when the camera rests and what goes on repeating.
   Usage: node tests/exits.cjs URL [out.json] */
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] }), p = await b.newPage(); await p.goto(process.argv[2]); await p.waitForFunction(() => window.amadal?.get().ready, null, { timeout: 90000 });
  const r = await p.evaluate(async () => {
    const { CATALOG, byDefault } = await amadal.catalog(), cm = await amadal.camera(), out = [];
    for (const t of CATALOG) { try { const P = (t.many ? t.many.map(n => byDefault(n, t.types)) : t.ask.map(q => q.at ?? byDefault(q.def, q.types))).filter(Boolean), s = await t.make(P, 16 / 9);
      // the camera rests from the first moment after which it hardly moves
      const c = x => cm.sampleScene(s, x), end = c(s.dur), far = (a, b) => Math.max(Math.abs(a.zoom - b.zoom), Math.hypot(a.lng - b.lng, a.lat - b.lat) * 2 ** b.zoom / 90, Math.abs(((a.bearing - b.bearing) % 360 + 540) % 360 - 180) / 25, Math.abs(a.pitch - b.pitch) / 25); let rest = s.dur; while (rest > 0 && far(c(rest), end) < .004) rest -= 1 / 30;
      const L = s.layers.map(l => ({ n: l.name, t: l.type, a: +l.start.toFixed(2), z: +(l.start + l.dur - s.dur).toFixed(2), i: +(l.start + Math.max(l.inAnim === 'none' ? 0 : l.inDur, ...(l.fx ?? []).filter(f => f.side === 'in').map(f => f.at + f.dur), 0)).toFixed(2), o: l.outAnim === 'none' ? '' : l.outAnim + l.outDur, of: (l.fx ?? []).filter(f => f.side === 'out').map(f => f.k + '@' + f.at + '/' + f.dur).join(), lo: (l.fx ?? []).filter(f => f.every || f.mode === 'motion').map(f => f.k + ':' + (f.mode ?? 'endless') + (f.times ? f.times : '')).join(), when: !!l.when, flow: l.flow || undefined, beat: l.type === 'marker' && ['pulse', 'target'].includes(l.shape) ? l.beat ?? 'endless' : undefined }));
      out.push({ id: t.id, col: t.col, name: t.name, dur: s.dur, rest: +rest.toFixed(2), moves: (s.moves ?? []).map(m => m.kind), eras: (s.eras ?? []).length, ins: [...new Set(L.map(l => l.i))].sort((a, b) => a - b).slice(-2), L }); } catch (e) { out.push({ id: t.id, err: String(e) }); } } return out;
  });
  fs.writeFileSync(process.argv[3] || '/tmp/exits.json', JSON.stringify(r)); console.log(r.length, 'templates', r.filter(x => x.err).map(x => x.id + ' ' + x.err)); await b.close();
})();
