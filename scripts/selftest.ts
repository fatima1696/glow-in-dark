import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { overshoot } from '../src/lib/motion';
import { resolveTimes, curveAt } from '../src/lib/timing';
import { sparkleAt, sparkleEvents } from '../src/lib/sparkle';
import { photonAt, photonHits, PHOTON_START, electronPlan, electronPos, EU, VACANCY, MISPLACED, R_LOW, R_HIGH } from '../src/lib/crystal';
import { ladder, electronState, N_E, Y_TRAP, Y_EXC, Y_GROUND } from '../src/lib/ladder';
import { eventsToCues, density, layerStats, LAYER } from '../src/lib/events';
import { chunkSentence } from '../src/lib/captions';
import { sceneEvents, hookGrains, glowGrains, glowKeys, glowActivity, LAMP_OFF, HOOK_CAM0, SPARK_SIZE } from '../src/events/glowEvents';
import { samplePath3D } from '../src/lib/camera';
import type { VideoData, Ev } from '../src/lib/types';

const data: VideoData = JSON.parse(readFileSync(new URL('../src/data/glow.json', import.meta.url), 'utf8'));
const R = resolveTimes(data), st = data.sentenceTimes;
const ok = (n: string) => console.log('ok  ', n);
const sc = (id: string) => R.scenes.find((s) => s.id === id)!;

{ let peak = 0; for (let k = 0; k <= 100; k++) peak = Math.max(peak, overshoot(k / 100, 0, 1)); assert(peak > 1.01 && peak < 1.13); ok('overshoot really overshoots'); }
assert.equal(data.sentences.length, 12); assert.equal(st.length, 13);
for (let i = 1; i < R.scenes.length; i++) assert.equal(R.scenes[i].from, R.scenes[i - 1].to);
assert.equal(R.scenes[R.scenes.length - 1].to, st[12]); ok('12 lines, 6 scenes tile the whole video');
for (const [name, ks] of Object.entries(R.curves)) for (let i = 1; i < ks.length; i++) assert(ks[i].t >= ks[i - 1].t, `curve ${name} not increasing at ${i}`); ok('sound curves are in time order');

// ---- line 4-5: photons arrive, electrons absorb energy and jump up (only some)
{ const hits = photonHits(0, 10); assert(hits.length > 15); const p = photonAt(0, PHOTON_START + 0.45)!; assert(p && p.u > 0.4 && p.u < 0.6); assert(photonAt(0, PHOTON_START - 0.1) === null);
  assert.deepEqual(photonAt(2, 3.3), photonAt(2, 3.3)); ok(`line 4: ${hits.length} photons land in 10 s, deterministic`);
  const m2 = 2, m3 = 6.7, el = electronPlan(m2, m3);
  const r = (id: number, t: number) => { const e = electronPos(id, t, m2, m3).pos; return Math.hypot(e[0] - EU[0], e[1] - EU[1]); };
  assert(Math.abs(r(0, m2 + 0.2) - R_LOW) < 1e-6 && Math.abs(r(0, m2 + 1.5) - R_HIGH) < 1e-6 && Math.abs(r(2, m2 + 2) - R_LOW) < 1e-6 && Math.abs(r(2, 20) - R_LOW) < 1e-6);
  assert(el[0].jumpAt < el[1].jumpAt && el[2].jumpAt === Infinity); ok('line 5: two electrons jump from the low to the high orbit, the third stays (some, not all)'); }
{ const m2 = 2, m3 = 6.7, el = electronPlan(m2, m3);
  for (const e of [el[0], el[1]]) assert(e.jumpAt < e.leaveAt && e.leaveAt < e.trapAt);
  const a = electronPos(0, el[0].trapAt + 1, m2, m3), b = electronPos(1, el[1].trapAt + 1, m2, m3);
  assert(a.stage === 'trapped' && Math.hypot(a.pos[0] - VACANCY[0], a.pos[1] - VACANCY[1]) < 0.1 && b.stage === 'trapped' && Math.hypot(b.pos[0] - MISPLACED[0], b.pos[1] - MISPLACED[1]) < 0.1);
  assert(electronPos(0, el[0].leaveAt + 0.5, m2, m3).stage === 'travel'); ok('line 6-7: electrons travel to the missing atom and the misplaced atom and stay caught there'); }

// ---- line 8-9: escape one by one, then each falls back and flashes
{ const p = sc('energy').params, m2 = p.marks[1], L = ladder(m2, p.length);
  for (let i = 1; i < N_E; i++) { assert(L.escapeAt(i) > L.escapeAt(i - 1)); assert(L.landAt(i) > L.landAt(i - 1)); }
  assert(L.escapeAt(N_E - 1) <= m2 - 0.6 + 1e-9 && L.fallAt(0) >= m2 + 0.1 - 1e-9 && L.landAt(N_E - 1) <= p.length - 0.4 + 1e-9);
  for (let i = 0; i < N_E; i++) { assert(L.escapeAt(i) < L.fallAt(i)); assert.equal(electronState(i, 0, L).y, Y_TRAP); assert.equal(electronState(i, L.fallAt(i) - 0.01, L).phase, 'rise'); assert.equal(electronState(i, L.landAt(i) + 0.01, L).y, Y_GROUND); assert(electronState(i, L.landAt(i) + 0.01, L).flash > 0.8); }
  assert.equal(Math.round(electronState(3, (L.escapeAt(3) + 0.7 + L.fallAt(3)) / 2, L).y * 10) / 10, Y_EXC);
  ok(`line 8: all ${N_E} escape one by one before line 9 starts; line 9: they fall in order, each flashing on landing`);
  const ev = sceneEvents.energy(p); assert.equal(ev.filter((e) => e.kind === 'flash').length, N_E); assert.equal(ev.filter((e) => e.kind === 'jump').length, N_E); ok('one jump sound per escape, one flash sound per landing'); }

// ---- line 10-11: sparkles
{ const o = hookGrains(), z = { ...o, activity: () => 0 };
  assert.equal(sparkleAt(5, 3.3, o), sparkleAt(5, 3.3, o)); for (let i = 0; i < 50; i++) for (let t = 0; t < 5; t += 0.05) assert.equal(sparkleAt(i, t, z), 0); ok('sparkle is deterministic and silent when activity is 0');
  let match = 0, total = 0; for (let i = 0; i < 14; i++) for (const t of sparkleEvents(i, 1, 8, o)) { total++; if (sparkleAt(i, t + 0.03, o) > 0.5) match++; } assert(total > 30 && match === total); ok(`every flash sound lines up with a visible flash (${total}/${total})`); }
{ const p = sc('glowfield').params, m2 = p.marks[1], o = glowGrains(p);
  const count = (a: number, b: number) => { let n = 0; for (let i = 0; i < 200; i++) n += sparkleEvents(i, a, b, o).length; return n; };
  const early = count(0.5, 3.5) / 3, late = count(p.length - 3, p.length) / 3; assert(late < 0.35 * early);
  assert(glowActivity(m2, m2 - 1) === 1 && glowActivity(m2, p.length) < 0.25 && glowActivity(m2, m2 + 1) < glowActivity(m2, m2 + 0.2)); ok(`line 11: flash rate falls from ${early.toFixed(0)}/s to ${late.toFixed(0)}/s as trapped electrons run out`);
  const k = glowKeys(p), px = (t: number) => { const c = samplePath3D(k, t, 0); return (SPARK_SIZE / (2 * c.pos[2] * Math.tan((c.fov * Math.PI) / 360))) * 1280; };
  assert(px(0) > 40 && px(p.length) < 12 && o.n >= 400); ok(`line 10: one flash is ${px(0).toFixed(0)} px at the start and ${px(p.length).toFixed(1)} px at the end, with ${o.n} grains in view: they blend into a steady glow`); }
{ const g = R.curves.glow, l = R.curves.lamp;
  assert(curveAt(l, st[0] + 1) === 1 && curveAt(l, st[0] + 2) === 0 && curveAt(l, st[11] + 1) === 1 && curveAt(l, st[11] + 0.2) === 0); assert(LAMP_OFF > 1.6 && LAMP_OFF < 1.75);
  assert(curveAt(g, st[0] + 1) === 0 && curveAt(g, st[1]) > 0.8 && curveAt(g, st[10]) > curveAt(g, st[11]) + 0.5 && curveAt(g, st[12]) > 0.9); ok('lamp is on, off (paint keeps glowing), then on again; the glow bed rises, fades with the trapped electrons, and returns on recharge'); }
{ const c = samplePath3D([HOOK_CAM0, { ...HOOK_CAM0, t: 2, pos: [0, 0, 3] }], 0, 0); assert.deepEqual(c.pos, HOOK_CAM0.pos); ok('camera path starts on the first key'); }

// ---- retime
{ const dir = mkdtempSync(join(tmpdir(), 'rt-')), words: { word: string; start: number; end: number }[] = []; let t = 0.4; const truth: number[] = [];
  for (const s of data.sentences) { truth.push(+t.toFixed(2)); for (const w of s.split(/\s+/)) { words.push({ word: w, start: +t.toFixed(2), end: +(t + 0.3).toFixed(2) }); t += 0.4; } t += 0.5; }
  writeFileSync(join(dir, 'w.json'), JSON.stringify({ words })); writeFileSync(join(dir, 'd.json'), JSON.stringify(data));
  execFileSync('node', ['scripts/retime.mjs', join(dir, 'd.json'), join(dir, 'w.json')], { stdio: 'pipe' });
  const out: VideoData = JSON.parse(readFileSync(join(dir, 'd.json'), 'utf8')); assert.deepEqual(out.sentenceTimes.slice(0, 12), truth);
  writeFileSync(join(dir, 'bad.json'), JSON.stringify({ words: words.slice(0, 30) })); let failed = false; try { execFileSync('node', ['scripts/retime.mjs', join(dir, 'd.json'), join(dir, 'bad.json')], { stdio: 'pipe' }); } catch { failed = true; } assert(failed);
  ok('retime.mjs maps real word times to sentence times and rejects a transcript that does not match'); }
{ const ch = chunkSentence(data.sentences[4], 0, 4.7); assert(ch.every((c) => c.text.split(' ').length <= 4)); ok('captions chunk to <= 4 words'); }

// ---- section 18: sound layers
const all: Ev[] = [];
for (const s of R.scenes) {
  const evs = sceneEvents[s.id](s.params), cues = eventsToCues(evs), ls = layerStats(evs), d = density(evs, s.params.length);
  assert(evs.every((e) => e.layer === LAYER[e.kind])); assert(ls.narrative > 0 && ls.phenomenon > 0, `${s.id}: both layers needed`); assert(ls.phenomenonFirstSecond, `${s.id}: phenomenon event in first second`);
  assert(d.longestGap <= 0.8, `${s.id} longestGap ${d.longestGap}`); assert(d.perSecond >= 0.7);
  const by: Record<string, number[]> = {}; for (const c of cues) (by[c.file.replace(/_\d\.wav$/, '')] ??= []).push(c.at);
  for (const k in by) for (let i = 1; i < by[k].length; i++) assert(by[k][i] - by[k][i - 1] >= 0.12 - 1e-9, `${s.id}/${k}`);
  console.log(`      ${s.id.padEnd(9)} len ${s.params.length.toFixed(2)}s  narrative ${ls.narrative}  phenomenon ${ls.phenomenon}  longestGap ${d.longestGap.toFixed(2)}`);
  for (const e of evs) all.push({ ...e, t: e.t + s.from });
  assert(data.scenes.find((x) => x.id === s.id)!.phenomena.length >= 1);
}
{ const ph = eventsToCues(all.filter((e) => e.layer === 'phenomenon')).length; assert(ph / data.durationSec >= 0.5); ok(`sound: both layers in every scene; ${ph} phenomenon cues = ${(ph / data.durationSec).toFixed(2)} per second (needs >= 0.5)`); }

// ---- section 18: visual variety
{ const v = data.scenes.map((s) => s.visual), keys = ['camera', 'palette', 'background', 'subject', 'light', 'style'] as const;
  assert(new Set(v.map((x) => x.setup)).size >= 3); for (let i = 1; i < v.length; i++) assert.notEqual(v[i].setup, v[i - 1].setup);
  for (let i = 1; i < v.length; i++) assert(keys.filter((k) => v[i][k] !== v[i - 1][k]).length >= 3, `scene ${i} differs from the previous in < 3 ways`);
  assert(v.some((x, i) => i > 0 && x.scale !== v[i - 1].scale)); assert(v.some((x) => x.style === 'flat-2d'));
  const xf = data.scenes.map((s) => s.xfStyle).filter(Boolean); for (let i = 1; i < xf.length; i++) assert.notEqual(xf[i], xf[i - 1]);
  ok(`visual variety: ${new Set(v.map((x) => x.setup)).size} setups, no repeats back to back, 3+ differences between neighbours, scale change, flat diagram beat, crossfade styles vary`); }
console.log('\nALL SELFTESTS PASSED');
