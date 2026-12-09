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
  const ank = [knee[0] + Math.sin(ts) * sh, knee[1] - Math.cos(ts) * sh];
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
  const s = pose(t, e), k = h / 1.55, cx = x + w * 0.45 - s.pr.hip[0] * k, gy = y + h - 16;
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
    const off = (baseLL(s.p) + e.llx * bell(s.p, 0.3, 0.16)) / 1000;
    const kp = [s.pr.knee[0] + off, s.pr.knee[1]], dir = [kp[0] - cop[0], kp[1] - cop[1]], n = Math.hypot(...dir);
    const end = [cop[0] + dir[0] / n * 1.0, cop[1] + dir[1] / n * 1.0];
    const ant = off > 0.005, col = ant ? '#3ccf7f' : off < -0.005 ? '#ff5a4f' : '#ffd23f';
    c.setLineDash([7, 5]); seg(c, T([cop[0], 0]), T(end), 2.5, col); c.setLineDash([]);
    c.fillStyle = col; c.font = '600 13px Archivo,sans-serif';
    c.fillText(`${ant ? 'Extension' : 'Flexion'} moment at knee · ${(off * 1000).toFixed(0)} mm`, x + 10, y + 56);
  }
  if (ov) { [['mpt', s.pr.mpt], ['adp', s.pr.adp], ['top', s.pr.adp], ['ank', s.pr.ank], ['heel', s.pr.heel], ['toe', s.pr.toe]].forEach(([n, q], i) => i !== 2 && dot(c, T(q), 4.5, COL[n])); }
  c.fillStyle = '#e8edf2'; c.font = '700 14px Archivo,sans-serif'; c.fillText(label, x + 10, y + 20);
  c.font = '13px Archivo,sans-serif'; c.fillStyle = bad ? '#ff8a80' : '#8fe3b0';
  c.fillText(`Knee ${legAngles(s.p, true, e, s.cyc).k.toFixed(0)}° · ${(s.p * 100).toFixed(0)}% cycle`, x + 10, y + 38);
  c.restore();
}
function front(c, x, y, w, h, t, e, ov, bad) {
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
  const pf = [hp[0] + 0.02 - e.rot * 0.0004, pl], pk = [hp[0] + 0.02 + thr * 3, (hp[1] + pl) / 2 + 0.03], pa = [pk[0] + (pf[0] - pk[0]) * 0.47, pk[1] - (pk[1] - pl) * 0.47];
  seg(c, T(hp), T(pk), 15 * k / 300, '#7a8a9a'); seg(c, T(pk), T(pa), 17 * k / 300, '#151a1f'); seg(c, T(pa), T([pf[0], pf[1] + 0.07]), 5 * k / 300, '#b9c2cc');
  c.save(); c.translate(...T([pf[0], pf[1] + 0.03])); c.rotate(-e.rot * D * 0.6); c.fillStyle = '#2b2e33'; c.fillRect(-14 * k / 300, -10 * k / 300, 28 * k / 300, 20 * k / 300); c.restore();
  seg(c, T(hs), T(hp), 30 * k / 300, '#5d6b78'); seg(c, T([0, hy]), T([0, hy + 0.5]), 46 * k / 300, '#5d6b78');
  if (ov) {
    c.setLineDash([6, 5]); seg(c, T([pk[0], pk[1]]), T([pk[0], 0]), 2, '#ff5a4f'); c.setLineDash([]);
    dot(c, T(pf), 4, COL.heel); dot(c, T(pk), 4.5, COL.mpt);
    if (pst && Math.abs(thr) > 0.004) { c.fillStyle = '#ff8a80'; c.font = '600 13px Archivo,sans-serif'; c.fillText(`${thr > 0 ? 'Lateral' : 'Medial'} thrust ${Math.abs(thr * 1000).toFixed(0)} mm (drawn ×3)`, x + 10, y + 36); }
    if (Math.abs(tilt) > 0.01) { c.fillStyle = '#ffd23f'; c.font = '600 13px Archivo,sans-serif'; c.fillText(`Pelvis ${(tilt / D).toFixed(1)}°`, x + 10, y + 54); }
  }
  c.fillStyle = '#e8edf2'; c.font = '700 13px Archivo,sans-serif'; c.fillText('Front view', x + 10, y + 18);
  c.restore();
}
function frame(c, W, H, t, ov) {
  const half = W / 2, sh = H * 0.62;
  side(c, 0, 0, half - 2, sh, t, GOOD, ov, 'Aligned (true)', false);
  side(c, half + 2, 0, half - 2, sh, t, BAD, ov, 'Misaligned (false)', true);
  front(c, 0, sh + 4, half - 2, H - sh - 4, t, GOOD, ov, false);
  front(c, half + 2, sh + 4, half - 2, H - sh - 4, t, BAD, ov, true);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.font = '11px Archivo,sans-serif'; c.textAlign = 'right'; c.fillText('Illustrative simulation, not patient data', W - 8, H - 6); c.textAlign = 'left';
}

/* ---- player ---- */
const cv = document.getElementById('gaitcv'), ctx = cv.getContext('2d');
let t = 0.0, playing = true, ov = true, rate = 0.45, last = 0;
function size() { const w = cv.clientWidth, dpr = Math.min(devicePixelRatio, 2); cv.width = w * dpr; cv.height = w * 0.62 * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
function draw() { frame(ctx, cv.clientWidth, cv.clientWidth * 0.62, t, ov); document.getElementById('gscrub').value = fr(t) * 1000; chartMark(); }
const ro = new ResizeObserver(() => { size(); draw(); }); ro.observe(cv);
function loop(ts) { if (playing && last) { t += (ts - last) / 1000 * rate; if (t > 4) t -= 4; draw(); } last = ts; requestAnimationFrame(loop); }
requestAnimationFrame(loop);
const $ = id => document.getElementById(id);
$('gplay').onclick = () => { playing = !playing; $('gplay').textContent = playing ? 'Pause' : 'Play'; };
$('gov').onclick = () => { ov = !ov; $('gov').textContent = ov ? 'Hide analysis' : 'Show analysis'; draw(); };
$('gslow').onclick = () => { rate = rate > 0.3 ? 0.18 : 0.45; $('gslow').textContent = rate < 0.3 ? 'Normal speed' : 'Slow motion'; };
$('gscrub').oninput = e => { playing = false; $('gplay').textContent = 'Play'; t = Math.floor(t) + e.target.value / 1000; draw(); };
document.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { playing = false; $('gplay').textContent = 'Play'; t = Math.floor(t) + +b.dataset.ph; draw(); });
$('grec').onclick = async () => {
  if (!cv.captureStream || !window.MediaRecorder) { $('grec').textContent = 'Not supported'; return; }
  const st = cv.captureStream(30), mr = new MediaRecorder(st, {mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm'}), ch = [];
  mr.ondataavailable = ev => ch.push(ev.data);
  mr.onstop = () => { const a = $('gdl'); a.href = URL.createObjectURL(new Blob(ch, {type: 'video/webm'})); a.download = `gait-${G.id}-aligned-vs-misaligned.webm`; a.hidden = false; $('grec').textContent = 'Record clip again'; };
  $('grec').textContent = 'Recording 2 steps…'; t = 0; playing = true; rate = 0.45; mr.start(); setTimeout(() => mr.stop(), 2 / 0.45 * 1000);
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
$('gpics').innerHTML = KF.map(([p, n]) => ['GOOD', 'BAD'].map(r => `<figure><canvas data-r="${r}" data-p="${p}"></canvas><figcaption>${r === 'GOOD' ? 'Aligned' : 'Misaligned'} · ${n}<a href="#" data-save>Save picture</a></figcaption></figure>`).join('')).join('');
function pics() {
  document.querySelectorAll('#gpics canvas').forEach(c => { const w = c.clientWidth, h = w * 1.05, dpr = Math.min(devicePixelRatio, 2); c.width = w * dpr; c.height = h * dpr; const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const e = c.dataset.r === 'GOOD' ? GOOD : BAD, sh = h * 0.64;
    side(x, 0, 0, w, sh, +c.dataset.p + 1, e, true, '', c.dataset.r === 'BAD'); front(x, 0, sh + 3, w, h - sh - 3, +c.dataset.p + 1, e, true, c.dataset.r === 'BAD'); });
}
const ro3 = new ResizeObserver(pics); ro3.observe($('gpics'));
$('gpics').addEventListener('click', ev => { const a = ev.target.closest('[data-save]'); if (!a) return; const c = a.closest('figure').querySelector('canvas'); a.href = c.toDataURL('image/png'); a.download = `gait-${G.id}-${c.dataset.r === 'GOOD' ? 'aligned' : 'misaligned'}-${Math.round(c.dataset.p * 100)}pct.png`; });
}
