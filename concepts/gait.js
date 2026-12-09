// Gait check: illustrative simulation of a transtibial amputee walking with an aligned vs a misaligned prosthesis.
// Not patient data. Joint curves are smoothed textbook patterns; misalignment effects follow typical clinical signs.
// Scenario keys (window.GAIT.bad): llx load line vs knee at midstance (mm, + anterior), kO knee flexion offset (deg),
// hOff heel-off shift (fraction of cycle, - early), lt lateral thrust (mm, + lateral), rot toe-out (deg), dl length (mm),
// asym step asymmetry (0..1), drift (deg per step).
{
const G = window.GAIT; if (!G) throw new Error('no GAIT');
const TAU = Math.PI * 2, D = Math.PI / 180;
const bell = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
const fr = x => x - Math.floor(x);
const ZERO = {llx: 0, kO: 0, hOff: 0, lt: 0, rot: 0, dl: 0, asym: 0, drift: 0};
const GOOD = {...ZERO}, BAD = {...ZERO, ...G.bad};
const L = {th: 0.45, sh: 0.43, ah: 0.07, heel: 0.06, toe: 0.20};
// drawn exaggeration of the misalignment (labels keep the real values)
const EX = e => ({...e, llx: e.llx * 1.6, kO: e.kO * 2, hOff: e.hOff * 1.6, lt: e.lt * 4, rot: e.rot * 2, dl: e.dl * 2.5, asym: e.asym * 1.6, drift: e.drift * 2, fs: e.llx * 1.6 / 1000 * 0.7});
const lerpE = (a, b, u) => Object.fromEntries(Object.keys(a).map(k => [k, a[k] + (b[k] - a[k]) * u]));

/* ---- joint curves (deg) ---- */
const hip = (p, s = 1) => (10 + 21 * Math.cos(TAU * (p - 0.03))) * s;
const kneeN = p => 3 + 15 * bell(p, 0.15, 0.08) + 58 * bell(p, 0.72, 0.11);
// foot pitch relative to ground (deg, toe up +): heel rocker, foot flat, heel-off, push-off, swing
function pitchF(p, ho) {
  if (p < 0.1) return 8 * (1 - p / 0.1);
  if (p < ho) return 0;
  if (p < 0.62) return -22 * (p - ho) / (0.62 - ho);
  if (p < 0.75) return -22 + 27 * (p - 0.62) / 0.13;
  return 5 + 3 * (p - 0.75) / 0.25;
}
function legAngles(p, pros, e, cyc) {
  const s = 1 + (pros ? -1 : 1) * e.asym / 2;
  let k = kneeN(p);
  if (pros) { const kO = e.kO + e.drift * cyc; k += kO * bell(p, 0.28, 0.13) + kO * 0.6 * bell(p, 0.12, 0.06); }
  let a = pitchF(p, pros ? 0.36 + e.hOff : 0.4);
  if (!pros && e.dl > 0) a -= Math.min(1, e.dl / 15) * 9 * bell(p, 0.25, 0.1); // vaulting on sound side
  return {h: hip(p, s), k, a};
}
function chain(hipP, ang, pros, e) {
  const tt = ang.h * D, ts = (ang.h - ang.k) * D, sh = L.sh + (pros ? e.dl / 1000 : 0);
  const knee = [hipP[0] + Math.sin(tt) * L.th, hipP[1] - Math.cos(tt) * L.th];
  const fs = pros && e.fs ? e.fs : 0;
  const ank = [knee[0] + Math.sin(ts) * sh + Math.cos(ts) * fs, knee[1] - Math.cos(ts) * sh + Math.sin(ts) * fs];
  const pitch = ang.a * D, f = [Math.cos(pitch), Math.sin(pitch)], up = [-f[1], f[0]];
  const sole = [ank[0] - up[0] * L.ah, ank[1] - up[1] * L.ah];
  const heel = [sole[0] - f[0] * L.heel, sole[1] - f[1] * L.heel], toe = [sole[0] + f[0] * L.toe, sole[1] + f[1] * L.toe];
  const ts2 = ts, dir = [Math.sin(ts2), -Math.cos(ts2)];
  const mpt = [knee[0] + dir[0] * 0.03, knee[1] + dir[1] * 0.03], adp = [knee[0] + dir[0] * 0.2, knee[1] + dir[1] * 0.2];
  return {hip: hipP, knee, ank, heel, toe, mpt, adp, ts, tt, f};
}
// walking speed so the stance foot does not slide: average backward speed of the ankle in mid-stance
function speed(e) {
  let sum = 0, n = 0;
  for (let p = 0.12; p < 0.42; p += 0.01) { const a = chain([0, 0], legAngles(p, true, e, 0), true, e).ank[0], b = chain([0, 0], legAngles(p + 0.01, true, e, 0), true, e).ank[0]; sum += (a - b) / 0.01; n++; }
  return sum / n;
}
function pose(t, e) {
  const cyc = Math.floor(t), p = fr(t), v = speed(e);
  const P = legAngles(p, true, e, cyc), S = legAngles(fr(p + 0.5), false, e, cyc);
  const a = chain([0, 0], P, true, e), b = chain([0, 0], S, false, e);
  const low = Math.min(a.heel[1], a.toe[1], b.heel[1], b.toe[1]);
  const hipP = [t * v, -low];
  const pr = chain(hipP, P, true, e), so = chain(hipP, S, false, e);
  return {p, cyc, pr, so, v, P};
}
const baseLL = p => p < 0.3 ? -30 + 45 * p / 0.3 : p < 0.55 ? 15 + 25 * (p - 0.3) / 0.25 : 40;
function metrics(e) {
  const k = q => legAngles(q, true, e, 0).k;
  const ho = 0.36 + e.hOff;
  return {
    kLR: k(0.15), kMS: k(0.3) - 3, ll: baseLL(0.3) + e.llx, ho: ho * 100, lt: e.lt, rot: 7 + e.rot,
    pel: Math.atan2(e.dl / 1000, 0.24) / D, asym: e.asym * 100, drift: e.drift * 4,
  };
}
const TARGET = [
  ['kLR', 'Knee flexion, loading response', '°', 8, 20], ['kMS', 'Knee flexion, midstance', '°', 0, 10],
  ['ll', 'Load line vs knee, midstance (+ anterior)', ' mm', -5, 25], ['ho', 'Heel-off (% of gait cycle)', '%', 30, 42],
  ['lt', 'Lateral thrust of socket, midstance', ' mm', -5, 5], ['rot', 'Toe-out', '°', 3, 10], ['pel', 'Pelvic obliquity in stance', '°', -2, 2],
  ['asym', 'Step length asymmetry', '%', 0, 10], ['drift', 'Socket angle drift over 4 steps', '°', -1, 1]];

/* ---- drawing ---- */
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888';
const COL = {mpt: '#ff4d4d', adp: '#ff9f43', top: '#4da3ff', ank: '#ffd23f', heel: '#3ccf7f', toe: '#c77dff'};
function seg(c, a, b, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }
function dot(c, a, r, col) { c.fillStyle = col; c.beginPath(); c.arc(a[0], a[1], r, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); }
function side(c, x, y, w, h, t, e, ov, label, bad) {
  const s = pose(t, EX(e)), k = h / 1.55, cx = x + w * 0.45 - s.pr.hip[0] * k, gy = y + h - 16;
  const T = q => [cx + q[0] * k, gy - q[1] * k];
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#20262d'; c.fillRect(x, y, w, h);
  c.fillStyle = '#2b333b'; c.fillRect(x, gy, w, h);
  for (let i = -2; i < 12; i++) { const gx = cx + (Math.floor(s.pr.hip[0] * 2) / 2 + i * 0.5 - 2) * k; seg(c, [gx, gy], [gx, gy + 6], 1, '#56606b'); }
  const leg = (q, pros, far) => {
    const a = far ? 0.55 : 1; c.globalAlpha = a;
    seg(c, T(q.hip), T(q.knee), 15 * k / 300, '#7a8a9a');
    if (pros) {
      seg(c, T(q.knee), T(q.adp), 16 * k / 300, '#151a1f');
      const top = T([q.adp[0], q.adp[1]]); seg(c, top, T(q.ank), 5 * k / 300, '#b9c2cc');
      c.fillStyle = '#2b2e33'; c.beginPath(); c.moveTo(...T(q.heel)); c.lineTo(...T(q.toe)); c.lineTo(...T([q.ank[0] + q.f[0] * 0.08, q.ank[1] + q.f[1] * 0.08])); c.lineTo(...T(q.ank)); c.closePath(); c.fill();
      seg(c, T(q.heel), T(q.toe), 6 * k / 300, '#3a3f45');
    } else {
      seg(c, T(q.knee), T(q.ank), 12 * k / 300, '#7a8a9a');
      seg(c, T(q.heel), T(q.toe), 7 * k / 300, '#5d6873');
    }
    c.globalAlpha = 1;
  };
  leg(s.so, false, true);
  seg(c, T(s.pr.hip), T([s.pr.hip[0] + 0.02, s.pr.hip[1] + 0.55]), 34 * k / 300, '#5d6b78');
  dot(c, T([s.pr.hip[0] + 0.02, s.pr.hip[1] + 0.67]), 13 * k / 300 * 2.2, '#5d6b78');
  leg(s.pr, true, false);
  const stance = s.p < 0.6;
  if (ov && stance) {
    const cop = s.pr.heel[1] < s.pr.toe[1] - 0.004 ? s.pr.heel : s.pr.toe[1] < s.pr.heel[1] - 0.004 ? s.pr.toe : [(s.pr.heel[0] + s.pr.toe[0]) / 2 + 0.02, 0];
    const off = (baseLL(s.p) + EX(e).llx * bell(s.p, 0.3, 0.16)) / 1000, real = (baseLL(s.p) + e.llx * bell(s.p, 0.3, 0.16));
    const kp = [s.pr.knee[0] + off, s.pr.knee[1]], dir = [kp[0] - cop[0], kp[1] - cop[1]], n = Math.hypot(...dir);
    const end = [cop[0] + dir[0] / n * 1.0, cop[1] + dir[1] / n * 1.0];
    const ant = off > 0.005, col = ant ? '#3ccf7f' : off < -0.005 ? '#ff5a4f' : '#ffd23f';
    c.setLineDash([7, 5]); seg(c, T([cop[0], 0]), T(end), 2.5, col); c.setLineDash([]);
    c.fillStyle = col; c.font = '600 13px Archivo,sans-serif';
    c.fillText(`${ant ? 'Extension' : 'Flexion'} moment at knee · ${real.toFixed(0)} mm`, x + 10, y + 56);
  }
  if (ov) { [['mpt', s.pr.mpt], ['adp', s.pr.adp], ['top', s.pr.adp], ['ank', s.pr.ank], ['heel', s.pr.heel], ['toe', s.pr.toe]].forEach(([n, q], i) => i !== 2 && dot(c, T(q), 4.5, COL[n])); }
  c.fillStyle = '#e8edf2'; c.font = '700 14px Archivo,sans-serif'; c.fillText(label, x + 10, y + 20);
  c.font = '13px Archivo,sans-serif'; c.fillStyle = bad ? '#ff8a80' : '#8fe3b0';
  c.fillText(`Knee ${legAngles(s.p, true, e, s.cyc).k.toFixed(0)}° · ${(s.p * 100).toFixed(0)}% cycle`, x + 10, y + 38);
  c.restore();
}
function front(c, x, y, w, h, t, e, ov, bad, label) {
  const R = e; e = EX(e);
  const s = pose(t, e), k = h / 1.15, gy = y + h - 12, cx = x + w / 2;
  const T = q => [cx + q[0] * k, gy - q[1] * k];
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#1b2026'; c.fillRect(x, y, w, h); c.fillStyle = '#2b333b'; c.fillRect(x, gy, w, h);
  const hy = s.pr.hip[1], pst = s.p < 0.6, sst = fr(s.p + 0.5) < 0.6;
  const tilt = (pst ? 1 : sst ? -1 : 0) * Math.atan2(e.dl / 1000, 0.24) * (pst ? bell(s.p, 0.3, 0.2) : bell(fr(s.p + 0.5), 0.3, 0.2));
  const hp = [0.1, hy + Math.sin(tilt) * 0.1], hs = [-0.1, hy - Math.sin(tilt) * 0.1];
  const lift = (q, hp2) => Math.max(0, Math.min(q.heel[1], q.toe[1]));
  // sound leg (left of image = medial side shown as patient's sound side)
  const sl = lift(s.so), sk = [hs[0] - 0.01, (hs[1] + sl) / 2 + 0.02], sf = [hs[0] - 0.02, sl];
  seg(c, T(hs), T(sk), 15 * k / 300, '#7a8a9a'); seg(c, T(sk), T(sf), 12 * k / 300, '#7a8a9a');
  // prosthetic leg with lateral thrust in stance
  const pl = lift(s.pr), thr = (pst ? bell(s.p, 0.3, 0.14) : 0) * e.lt / 1000;
  const pf = [hp[0] + 0.02 - e.rot * 0.0004, pl], pk = [hp[0] + 0.02 + thr, (hp[1] + pl) / 2 + 0.03], pa = [pk[0] + (pf[0] - pk[0]) * 0.47, pk[1] - (pk[1] - pl) * 0.47];
  seg(c, T(hp), T(pk), 15 * k / 300, '#7a8a9a'); seg(c, T(pk), T(pa), 17 * k / 300, '#151a1f'); seg(c, T(pa), T([pf[0], pf[1] + 0.07]), 5 * k / 300, '#b9c2cc');
  c.save(); c.translate(...T([pf[0], pf[1] + 0.03])); c.rotate(-e.rot * D * 0.6); c.fillStyle = '#2b2e33'; c.fillRect(-14 * k / 300, -10 * k / 300, 28 * k / 300, 20 * k / 300); c.restore();
  seg(c, T(hs), T(hp), 30 * k / 300, '#5d6b78'); seg(c, T([0, hy]), T([0, hy + 0.5]), 46 * k / 300, '#5d6b78');
  if (ov) {
    c.setLineDash([6, 5]); seg(c, T([pk[0], pk[1]]), T([pk[0], 0]), 2, '#ff5a4f'); c.setLineDash([]);
    dot(c, T(pf), 4, COL.heel); dot(c, T(pk), 4.5, COL.mpt);
    if (pst && Math.abs(thr) > 0.004) { c.fillStyle = '#ff8a80'; c.font = '600 13px Archivo,sans-serif'; c.fillText(`${thr > 0 ? 'Lateral' : 'Medial'} thrust ${Math.abs(R.lt * bell(s.p, 0.3, 0.14)).toFixed(0)} mm`, x + 10, y + 36); }
    if (Math.abs(tilt) > 0.01) { c.fillStyle = '#ffd23f'; c.font = '600 13px Archivo,sans-serif'; c.fillText(`Pelvis ${(tilt / 2.5 / D).toFixed(1)}°`, x + 10, y + 54); }
  }
  c.fillStyle = '#e8edf2'; c.font = '700 13px Archivo,sans-serif'; c.fillText(label || 'Front view', x + 10, y + 18);
  c.restore();
}
/* ---- socket / coupling panel ---- */
const C0 = {fx: 5, ab: 0, ap: 0, ml: 0, rot: 0, len: 0, df: 0, lock: 1};
const CORR = G.corr || {};
const XS = {fx: 4, ab: 5, ap: 5, ml: 5, rot: 2, len: 3, df: 5};
const setting = u => Object.fromEntries(Object.keys(C0).map(k => [k, C0[k] + (CORR[k] || 0) * (u - 1)]));
const exS = st => Object.fromEntries(Object.keys(C0).map(k => [k, C0[k] + (st[k] - C0[k]) * (XS[k] || 1)]));
const ROWS = [['fx', 'Socket flexion', '°'], ['ab', 'Socket abduction', '°'], ['ap', 'Foot A–P (+ ant.)', ' mm'], ['ml', 'Foot M–L (+ lat.)', ' mm'],
  ['rot', 'Foot toe-out', '°'], ['len', 'Length', ' mm'], ['df', 'Foot dorsiflexion', '°']];
const sg = v => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(Math.round(v * 10) / 10);
function rotP(p, pv, a) { const s = Math.sin(a), c = Math.cos(a), x = p[0] - pv[0], y = p[1] - pv[1]; return [pv[0] + x * c + y * s, pv[1] - x * s + y * c]; }
function poly(c, pts, fill, stroke, dash) { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.setLineDash(dash || []); c.strokeStyle = stroke; c.lineWidth = 1.6; c.stroke(); c.setLineDash([]); } }
function arrow(c, a, b, col) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 5) return; const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
  seg(c, a, b, 2.5, col); c.fillStyle = col; c.beginPath(); c.moveTo(...b); c.lineTo(b[0] - ux * 9 - uy * 5, b[1] - uy * 9 + ux * 5); c.lineTo(b[0] - ux * 9 + uy * 5, b[1] - uy * 9 - ux * 5); c.fill();
}
// one mini view of socket + coupling + pylon + foot; plane 's' sagittal, 'c' coronal, 't' top
function mini(c, x, y, w, h, plane, st, tg, mode) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#1b2026'; c.fillRect(x, y, w, h);
  const s = plane === 't' ? w / 330 : (h - 22) / 640, cx = x + w * (plane === 's' ? 0.42 : 0.5), gy = y + h - 8;
  const M = q => plane === 't' ? [cx + q[0] * s, y + h * 0.55 - q[1] * s] : [cx + q[0] * s, gy - q[1] * s];
  const build = q => {
    const e = exS(q), L = e.len, out = {};
    if (plane === 't') {
      const r = -(7 + e.rot) * D, f = [[-30, -45], [30, -45], [40, 150], [0, 175], [-38, 150]].map(p => rotP([p[1] * 0 + p[0], p[1]], [0, 0], r));
      out.foot = f; out.ref = rotP([0, 175], [0, 0], r); return out;
    }
    const tilt = (plane === 's' ? e.fx : e.ab) * D, shift = plane === 's' ? e.ap : e.ml, pv = [0, 372 + L];
    out.socket = [[-30, 372], [30, 372], [64, 610], [-64, 610]].map(p => rotP([p[0], p[1] + L], pv, tilt));
    out.block = [[-34, 334 + L], [34, 334 + L], [34, 372 + L], [-34, 372 + L]];
    out.pylon = [[shift - 13, 70], [shift + 13, 70], [shift + 13, 340 + L], [shift - 13, 340 + L]];
    const df = plane === 's' ? e.df * D : 0;
    out.foot = (plane === 's' ? [[-55, 0], [190, 0], [150, 32], [40, 70], [-30, 70], [-55, 30]] : [[-45, 0], [45, 0], [38, 70], [-38, 70]]).map(p => rotP(p, [0, 70], -df)).map(p => [p[0] + shift, p[1]]);
    out.ref = rotP([0, 610 + L], pv, tilt); out.ank = [shift, 40]; out.lock = q.lock;
    return out;
  };
  const cur = build(st), tgt = build(tg);
  if (plane !== 't') seg(c, M([-200, 0]), M([260, 0]), 1, '#56606b');
  else { c.setLineDash([4, 4]); seg(c, M([0, -60]), M([0, 210]), 1, '#56606b'); c.setLineDash([]); }
  const P = a => a.map(M);
  if (plane === 't') {
    poly(c, P(build(C0).foot), null, '#8a96a3', [3, 3]);
    poly(c, P(cur.foot), '#2b2e33', mode === 2 ? '#3ccf7f' : '#ff8a80');
  } else {
    poly(c, P(cur.foot), '#2b2e33'); poly(c, P(cur.pylon), '#b9c2cc'); poly(c, P(cur.block), cur.lock ? '#4da3ff' : '#c77dff'); poly(c, P(cur.socket), '#151a1f', '#5d6b78');
  }
  if (mode < 2) {
    if (plane === 't') poly(c, P(tgt.foot), null, '#3ccf7f', [5, 4]);
    else { [tgt.socket, tgt.foot, tgt.pylon].forEach(a => poly(c, P(a), null, '#3ccf7f', [5, 4])); }
    arrow(c, M(cur.ref), M(tgt.ref), '#ffd23f'); if (plane !== 't') arrow(c, M(cur.ank), M(tgt.ank), '#ffd23f');
  }
  c.fillStyle = '#e8edf2'; c.font = '700 12px Archivo,sans-serif'; c.fillText(plane === 's' ? 'Side' : plane === 'c' ? 'Front' : 'Top (foot)', x + 6, y + 15);
  c.restore();
}
const PH = [['1 · Misaligned walk', '#ff5a4f'], ['2 · Correction on the socket', '#ffd23f'], ['3 · Aligned walk', '#3ccf7f']];
function panel(c, x, y, w, h, u, ph) {
  c.fillStyle = '#14181d'; c.fillRect(x, y, w, h);
  const st = setting(u), tg = setting(1), vy = y + 32, vh = h - 36, vw = Math.max(60, Math.min(vh * 0.8, (w - 330) / 3 - 6));
  c.fillStyle = PH[ph][1]; c.font = '800 16px Archivo,sans-serif'; c.fillText(PH[ph][0], x + 8, y + 22);
  ['s', 'c', 't'].forEach((pl, i) => mini(c, x + 8 + i * (vw + 6), vy, vw, vh, pl, st, tg, ph === 2 ? 2 : ph));
  const tx = x + 8 + 3 * (vw + 6) + 10, rows = ROWS.filter(([k]) => CORR[k] || k === 'fx');
  c.font = '13px Archivo,sans-serif';
  const nw = Math.max(...rows.map(r => c.measureText(r[1]).width), 60), c2 = tx + nw + 14, c3 = c2 + 62;
  let ty = vy + 12;
  c.font = '700 13px Archivo,sans-serif'; c.fillStyle = '#e8edf2'; c.fillText('Setting', tx, ty); c.fillText('Now', c2, ty); c.fillText('Change', c3, ty);
  c.font = '13px Archivo,sans-serif';
  rows.forEach(([k, n, un]) => {
    ty += 20; const ch = CORR[k] || 0, left = ch * (1 - u);
    c.fillStyle = ch ? '#e8edf2' : '#8a96a3'; c.fillText(n, tx, ty);
    c.fillText(`${Math.round(st[k] * 10) / 10}${un}`, c2, ty);
    c.fillStyle = !ch ? '#8a96a3' : Math.abs(left) < 0.05 ? '#3ccf7f' : '#ffd23f';
    c.fillText(!ch ? '–' : Math.abs(left) < 0.05 ? '✓ done' : `${sg(left)}${un}`, c3, ty);
  });
  if (CORR.lock) { ty += 20; c.fillStyle = u < 1 ? '#c77dff' : '#3ccf7f'; c.fillText(u < 1 ? 'Lock: jamming (soft, drifts)' : 'Lock: rigid (B or K)', tx, ty); }
  ty += 26; c.font = '600 13px Archivo,sans-serif'; c.fillStyle = PH[ph][1];
  c.fillText(ph === 0 ? `Error: ${G.short}` : ph === 1 ? `Adjusting: ${G.tool}` : `Corrected with: ${G.tool}`, tx, ty);
  c.fillStyle = 'rgba(255,255,255,.5)'; c.font = '11px Archivo,sans-serif';
  c.fillText('Green dashed = target · yellow arrow = needed change', tx, y + h - 22); c.fillText('Deviations drawn ×2–4; numbers are real values', tx, y + h - 8);
}
/* ---- sequence: misaligned walk -> correction -> aligned walk ---- */
const CYC = 3, GR = 0.45, P1 = CYC / GR, P2 = 5, P3 = CYC / GR, TOT = P1 + P2 + P3;
const smooth = q => { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); };
function at(S) {
  if (S < P1) return {ph: 0, t: S * GR, e: BAD, u: 0};
  if (S < P1 + P2) { const u = smooth((S - P1 - 0.7) / 3.4); return {ph: 1, t: 0.3, e: lerpE(BAD, GOOD, u), u}; }
  return {ph: 2, t: (S - P1 - P2) * GR, e: GOOD, u: 1};
}
function frame(c, W, H, S, ov) {
  const a = at(S), ph = H * 0.4, sw = W * 0.6;
  panel(c, 0, 0, W, ph - 3, a.u, a.ph);
  const lab = a.ph === 0 ? 'Misaligned (false)' : a.ph === 1 ? 'Standing: correcting…' : 'Aligned (true)';
  side(c, 0, ph, sw - 2, H - ph, a.t, a.e, ov, lab, a.ph === 0);
  front(c, sw + 2, ph, W - sw - 2, H - ph, a.t, a.e, ov, a.ph === 0, 'Front view');
  c.fillStyle = '#56606b'; c.fillRect(0, H - 4, W, 4); c.fillStyle = PH[a.ph][1]; c.fillRect(0, H - 4, W * S / TOT, 4);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.font = '11px Archivo,sans-serif'; c.textAlign = 'right'; c.fillText('Illustrative simulation, not patient data', W - 8, H - 10); c.textAlign = 'left';
  return a;
}

/* ---- player ---- */
const AR = 0.85;
const cv = document.getElementById('gaitcv'), ctx = cv.getContext('2d');
let S = 0, t = 0, playing = true, ov = true, sp = 1, last = 0;
function size() { const w = cv.clientWidth, dpr = Math.min(devicePixelRatio, 2); cv.width = w * dpr; cv.height = w * AR * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
function draw() { const a = frame(ctx, cv.clientWidth, cv.clientWidth * AR, S, ov); t = a.t; document.getElementById('gscrub').value = S / TOT * 1000; chartMark(); }
const ro = new ResizeObserver(() => { size(); draw(); }); ro.observe(cv);
function loop(ts) { if (playing && last) { S += (ts - last) / 1000 * sp; if (S >= TOT) S -= TOT; draw(); } last = ts; requestAnimationFrame(loop); }
requestAnimationFrame(loop);
const $ = id => document.getElementById(id);
const pause = () => { playing = false; $('gplay').textContent = 'Play'; };
$('gplay').onclick = () => { playing = !playing; $('gplay').textContent = playing ? 'Pause' : 'Play'; };
$('gov').onclick = () => { ov = !ov; $('gov').textContent = ov ? 'Hide analysis' : 'Show analysis'; draw(); };
$('gslow').onclick = () => { sp = sp > 0.6 ? 0.4 : 1; $('gslow').textContent = sp < 0.6 ? 'Normal speed' : 'Slow motion'; };
$('gscrub').oninput = e => { pause(); S = e.target.value / 1000 * TOT; draw(); };
document.querySelectorAll('[data-seq]').forEach(b => b.onclick = () => { S = [0, P1, P1 + P2][+b.dataset.seq]; playing = true; $('gplay').textContent = 'Pause'; draw(); });
$('grec').onclick = async () => {
  if (!cv.captureStream || !window.MediaRecorder) { $('grec').textContent = 'Not supported'; return; }
  const st = cv.captureStream(30), mr = new MediaRecorder(st, {mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm'}), chunks = [];
  mr.ondataavailable = ev => chunks.push(ev.data);
  mr.onstop = () => { const a = $('gdl'); a.href = URL.createObjectURL(new Blob(chunks, {type: 'video/webm'})); a.download = `gait-${G.id}-misaligned-correction-aligned.webm`; a.hidden = false; $('grec').textContent = 'Record clip again'; };
  $('grec').textContent = `Recording ${Math.round(TOT)} s…`; S = 0; sp = 1; playing = true; $('gplay').textContent = 'Pause'; mr.start(); setTimeout(() => mr.stop(), TOT * 1000);
};

/* ---- knee chart ---- */
const ch = $('gchart');
function chart() {
  const W = ch.clientWidth, H = ch.clientHeight, m = {l: 40, r: 12, t: 12, b: 26};
  const X = p => m.l + p * (W - m.l - m.r), Yv = v => H - m.b - (v + 10) / 80 * (H - m.t - m.b);
  const path = e => Array.from({length: 101}, (_, i) => `${i ? 'L' : 'M'}${X(i / 100).toFixed(1)},${Yv(legAngles(i / 100, true, e, 0).k).toFixed(1)}`).join('');
  const band = Array.from({length: 61}, (_, i) => `${i ? 'L' : 'M'}${X(i / 100)},${Yv(legAngles(i / 100, true, GOOD, 0).k + 5)}`).join('') + Array.from({length: 61}, (_, i) => `L${X((60 - i) / 100)},${Yv(legAngles((60 - i) / 100, true, GOOD, 0).k - 5)}`).join('') + 'Z';
  ch.innerHTML = `<path d="${band}" fill="#3ccf7f" opacity=".18"/>
${[0, 20, 40, 60].map(v => `<line x1="${m.l}" x2="${W - m.r}" y1="${Yv(v)}" y2="${Yv(v)}" stroke="var(--line)"/><text x="${m.l - 6}" y="${Yv(v) + 4}" text-anchor="end">${v}°</text>`).join('')}
<line x1="${X(0.6)}" x2="${X(0.6)}" y1="${m.t}" y2="${H - m.b}" stroke="var(--line)" stroke-dasharray="3 3"/><text x="${X(0.3)}" y="${H - 8}" text-anchor="middle">Stance</text><text x="${X(0.8)}" y="${H - 8}" text-anchor="middle">Swing</text>
<path d="${path(GOOD)}" fill="none" stroke="var(--mut)" stroke-width="2"/><path d="${path(BAD)}" fill="none" stroke="var(--red)" stroke-width="2.5"/>
<line id="gmark" x1="0" x2="0" y1="${m.t}" y2="${H - m.b}" stroke="var(--blue)" stroke-width="2"/>
<text x="${W - m.r}" y="${m.t + 12}" text-anchor="end" fill="var(--red)">misaligned</text><text x="${W - m.r}" y="${m.t + 28}" text-anchor="end" fill="var(--mut)">aligned ± 5° band</text>`;
  ch.dataset.l = m.l; ch.dataset.w = W - m.l - m.r;
}
function chartMark() { const mk = document.getElementById('gmark'); if (mk) { const x = +ch.dataset.l + fr(t) * +ch.dataset.w; mk.setAttribute('x1', x); mk.setAttribute('x2', x); } }
const ro2 = new ResizeObserver(chart); ro2.observe(ch);

/* ---- metrics table ---- */
const mg = metrics(GOOD), mb = metrics(BAD);
const ok = (v, lo, hi) => v >= lo - 1e-9 && v <= hi + 1e-9;
$('gtab').innerHTML = TARGET.map(([k, n, u, lo, hi]) => `<tr><td>${n}</td><td class="num ${ok(mg[k], lo, hi) ? 'ok' : 'no'}">${mg[k].toFixed(0)}${u}</td><td class="num ${ok(mb[k], lo, hi) ? 'ok' : 'no'}">${mb[k].toFixed(0)}${u}</td><td class="num">${lo} to ${hi}${u}</td></tr>`).join('');

/* ---- key frame pictures ---- */
const KF = [[0.02, 'Heel strike'], [0.3, 'Midstance'], [0.5, 'Heel-off / push-off']];
$('gpics').innerHTML = ['BAD', 'GOOD'].map(r => `<figure><canvas data-sock="${r}"></canvas><figcaption>Socket ${r === 'BAD' ? 'before (misaligned)' : 'after correction'}<a href="#" data-save>Save picture</a></figcaption></figure>`).join('') + KF.map(([p, n]) => ['BAD', 'GOOD'].map(r => `<figure><canvas data-r="${r}" data-p="${p}"></canvas><figcaption>${r === 'GOOD' ? 'Aligned' : 'Misaligned'} · ${n}<a href="#" data-save>Save picture</a></figcaption></figure>`).join('')).join('');
function pics() {
  document.querySelectorAll('#gpics canvas[data-sock]').forEach(c => { const w = c.clientWidth, h = w * 0.5, dpr = Math.min(devicePixelRatio, 2); c.width = w * dpr; c.height = h * dpr; const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const u = c.dataset.sock === 'BAD' ? 0 : 1, vw = w / 3 - 4; ['s', 'c', 't'].forEach((pl, i) => mini(x, i * (vw + 6), 0, vw, h, pl, setting(u), setting(1), u ? 2 : 0)); });
  document.querySelectorAll('#gpics canvas[data-r]').forEach(c => { const w = c.clientWidth, h = w * 1.05, dpr = Math.min(devicePixelRatio, 2); c.width = w * dpr; c.height = h * dpr; const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const e = c.dataset.r === 'GOOD' ? GOOD : BAD, sh = h * 0.64;
    side(x, 0, 0, w, sh, +c.dataset.p + 1, e, true, '', c.dataset.r === 'BAD'); front(x, 0, sh + 3, w, h - sh - 3, +c.dataset.p + 1, e, true, c.dataset.r === 'BAD'); });
}
const ro3 = new ResizeObserver(pics); ro3.observe($('gpics'));
$('gpics').addEventListener('click', ev => { const a = ev.target.closest('[data-save]'); if (!a) return; const c = a.closest('figure').querySelector('canvas'); a.href = c.toDataURL('image/png'); a.download = c.dataset.sock ? `socket-${G.id}-${c.dataset.sock === 'BAD' ? 'before' : 'after'}.png` : `gait-${G.id}-${c.dataset.r === 'GOOD' ? 'aligned' : 'misaligned'}-${Math.round(c.dataset.p * 100)}pct.png`; });
}
