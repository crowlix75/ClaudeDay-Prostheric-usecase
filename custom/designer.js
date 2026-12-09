// Prompt-driven cover designer for the Customization tab.
// Static only: the prompt is parsed with a keyword vocabulary, no AI service.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const $ = id => document.getElementById(id);

/* ---------- vocabulary ---------- */
const COLORS = {
  black:'#111214', white:'#f4f5f6', grey:'#8b939c', gray:'#8b939c', silver:'#c4c9cf', charcoal:'#33383d', graphite:'#3a3f45',
  titanium:'#8e9399', red:'#d42a24', crimson:'#b3152b', burgundy:'#6e1427', maroon:'#6b1a1a', orange:'#ff6a13', amber:'#ffb000',
  yellow:'#ffd21f', gold:'#d4a62a', bronze:'#a86b32', copper:'#b8643a', brown:'#6f4a2f', tan:'#c8a27a', beige:'#d9c6a5',
  cream:'#f1e6cc', khaki:'#b5a77a', olive:'#6b7330', green:'#1f9a4b', lime:'#8fd400', mint:'#98e2c0', teal:'#13827f',
  turquoise:'#1fc3c0', cyan:'#14c8e6', skyblue:'#69b7ff', blue:'#1f6fd1', royal:'#2348c8', navy:'#14254d', purple:'#6b3fb8',
  violet:'#7a44d6', lavender:'#b9a3e8', magenta:'#d1198a', pink:'#f27bb0', hotpink:'#ff2f92', coral:'#ff6f61', rose:'#e26d8a',
  skin:'#e0b896', wood:'#9c6a3c', walnut:'#5e3b22', oak:'#b8864f', bamboo:'#d8b979',
  neongreen:'#39ff14', neonpink:'#ff2fa0', neonyellow:'#e7ff1f', neonorange:'#ff5e00', neonblue:'#1f51ff'
};
const PATTERNS = {
  lattice:'lattice', mesh:'lattice', grid:'lattice', trellis:'lattice', diamond:'lattice', diamonds:'lattice', net:'lattice',
  voronoi:'voronoi', organic:'voronoi', cells:'voronoi', cellular:'voronoi', bone:'voronoi', bubbles:'voronoi',
  hex:'hex', hexagon:'hex', hexagons:'hex', hexagonal:'hex', honeycomb:'hex',
  stripes:'stripes', stripe:'stripes', striped:'stripes', stripy:'stripes', lines:'stripes', pinstripe:'stripes',
  waves:'waves', wave:'waves', wavy:'waves', flow:'waves', flowing:'waves', ripples:'waves',
  dots:'dots', dot:'dots', dotted:'dots', spots:'dots', spotted:'dots', polka:'dots', perforated:'dots',
  camo:'camo', camouflage:'camo', military:'camo',
  solid:'solid', plain:'solid', clean:'solid', uni:'solid'
};
const SHAPES = {
  slim:'slim', thin:'slim', sleek:'slim', narrow:'slim', slender:'slim', minimal:'slim',
  natural:'natural', realistic:'natural', anatomical:'natural', lifelike:'natural', match:'natural', matching:'natural', mirrored:'natural',
  bulky:'bulky', chunky:'bulky', robust:'bulky', wide:'bulky', heavy:'bulky', big:'bulky', strong:'bulky',
  geometric:'geometric', faceted:'geometric', lowpoly:'geometric', angular:'geometric', polygonal:'geometric', crystal:'geometric',
  sporty:'sporty', athletic:'sporty', dynamic:'sporty', aero:'sporty', aerodynamic:'sporty', muscular:'sporty', racing:'sporty',
  tube:'tube', cylinder:'tube', cylindrical:'tube', straight:'tube'
};
const FINISHES = {
  matte:'matte', matt:'matte', flat:'matte', rubber:'matte', rubberised:'matte', soft:'matte',
  satin:'satin', silk:'satin', eggshell:'satin',
  gloss:'gloss', glossy:'gloss', shiny:'gloss', polished:'gloss', lacquer:'gloss', lacquered:'gloss', piano:'gloss',
  metallic:'metallic', metal:'metallic', chrome:'metallic', brushed:'metallic', anodised:'metallic', anodized:'metallic', pearl:'metallic',
  carbon:'carbon', wood:'wood', wooden:'wood', walnut:'wood', oak:'wood', bamboo:'wood', woodgrain:'wood'
};
const COVERS = {
  full:'full', fullcover:'full', complete:'full', wrap:'full', wraparound:'full', closed:'full', '360':'full',
  half:'half', halfshell:'half', back:'half', rear:'half', posterior:'half',
  front:'front', frontshell:'front', shin:'front', anterior:'front',
  openframe:'frame', frame:'frame', skeleton:'frame', exo:'frame', exoskeleton:'frame', cage:'frame', ribs:'frame',
  nocover:'none', none:'none', bare:'none', exposed:'none', naked:'none'
};
const CUT = new Set(['cutouts','cutout','open','seethrough','holes','vents','vented','airy','ventilated','openwork','pierced']);
const ROLE_ACCENT = new Set(['accent','accents','details','detail','trim','highlights','pattern','print','lining','edges','edge']);
const ROLE_ADAPTER = new Set(['adapter','adapters','pyramid','coupling','clamp','clamps','hardware','fittings','metalwork']);
const ROLE_BASE = new Set(['calf','cover','shell','body','base','leg','sleeve','fairing','background','main']);
const STOP = new Set(['a','an','the','with','and','of','in','on','for','to','my','me','i','it','its','that','this','is','be','some','very','really','bit','little','lot','plus','style','styled','look','looking','finish','finished','colour','color','coloured','colored','tone','tones','like','please','make','design','want','give','prosthesis','prosthetic','below','knee','lower','also','but','has','have','using','made','from','light','dark','pale','deep','bright','neon','pattern','shape','shaped','cover','calf','shell','leg','sleeve','engraved','engraving','initials','text','name','or','as','at','by','all','over','around','paint','painted','other','one','side','just','only','sound','same','new','nice','cool']);
const PHRASES = [
  [/low[\s-]?poly/g,'lowpoly'],[/see[\s-]?through/g,'seethrough'],[/cut[\s-]?outs?/g,'cutouts'],[/carbon[\s-]?fib(?:re|er)/g,'carbon'],
  [/open[\s-]?frame/g,'openframe'],[/front[\s-]?shell/g,'frontshell'],[/(?:half|calf)[\s-]?shell/g,'halfshell'],[/full[\s-]?cover/g,'fullcover'],
  [/skin[\s-]?(?:tone|toned|coloured|colored|match(?:ed|ing)?|colour|color)/g,'skin'],[/polka[\s-]?dots?/g,'dots'],[/sky[\s-]?blue/g,'skyblue'],
  [/navy[\s-]?blue/g,'navy'],[/royal[\s-]?blue/g,'royal'],[/hot[\s-]?pink/g,'hotpink'],[/racing[\s-]?stripes?/g,'stripes'],
  [/no[\s-]?cover/g,'nocover'],[/wood[\s-]?grain/g,'woodgrain'],[/neon[\s-]?(green|pink|yellow|orange|blue)/g,'neon$1'],
  [/(?:dark|charcoal)[\s-]?gr[ae]y/g,'charcoal'],[/wrap[\s-]?around/g,'wraparound'],[/open[\s-]?work/g,'openwork'],[/grey|gray/g,'grey']
];

const DEFAULTS = { shape:'natural', coverage:'full', base:'#d9dde2', accent:'#1f6fd1', adapter:'#1f6fd1', finish:'satin', pattern:'solid', cutouts:false, density:2, text:'', seed:7 };
const LABEL = {
  shape:{natural:'Natural calf',slim:'Slim',bulky:'Bulky',geometric:'Geometric (faceted)',sporty:'Sporty',tube:'Straight tube'},
  coverage:{full:'Full cover',half:'Half (calf shell)',front:'Front shell',frame:'Open frame',none:'No cover'},
  finish:{matte:'Matte',satin:'Satin',gloss:'Gloss',metallic:'Metallic',carbon:'Carbon',wood:'Wood'},
  pattern:{solid:'Solid',lattice:'Lattice',voronoi:'Voronoi',hex:'Hex',stripes:'Stripes',waves:'Waves',dots:'Dots',camo:'Camo'}
};
const NAME_OF = Object.fromEntries(Object.entries(COLORS).map(([k,v])=>[v,k]));
NAME_OF['#1d2024']='carbon black';

/* ---------- colour helpers ---------- */
const hexN = h => { h=h.replace('#',''); if(h.length===3) h=[...h].map(c=>c+c).join(''); return parseInt(h,16); };
const toHex = n => '#'+n.toString(16).padStart(6,'0');
function mix(a,b,t){ const A=hexN(a),B=hexN(b); const c=s=>Math.round(((A>>s)&255)*(1-t)+((B>>s)&255)*t); return toHex((c(16)<<16)|(c(8)<<8)|c(0)); }
const lum = h => { const n=hexN(h); return (0.299*((n>>16)&255)+0.587*((n>>8)&255)+0.114*(n&255))/255; };
const okHex = s => /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s);
const normHex = s => { s=s.replace('#',''); if(s.length===3) s=[...s].map(c=>c+c).join(''); return '#'+s.toLowerCase(); };

/* ---------- prompt parser ---------- */
export function parsePrompt(raw){
  const d = { ...DEFAULTS, seed: Math.floor(Math.random()*9999) };
  const got = {}; let text = raw;
  // engraving text: quoted, or after initials/monogram/engraved/text/name
  let m = text.match(/["“”]([^"“”]{1,16})["“”]/);
  if(!m) m = text.match(/\b(?:initials?|monogram|engrav\w*|text|name|letters?|reading|saying)\s*(?:of|with|:|=)?\s*([A-Za-z0-9&.\-]{1,12})\b/i);
  if(m && !STOP.has(m[1].toLowerCase())){ d.text = m[1].trim(); got.text = true; text = text.replace(m[0],' '); }
  let s = ' '+text.toLowerCase()+' ';
  for(const [re,rep] of PHRASES) s = s.replace(re,rep);
  let toks = s.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|[a-z0-9]+(?:-[a-z0-9]+)*|,/g) || [];
  toks = toks.flatMap(t => (t.includes('-') && !(t in COLORS)) ? t.split('-') : [t]);
  const unknown = [];
  const colorAt = i => { const t=toks[i]; if(!t) return null; if(t[0]==='#' && okHex(t)) return normHex(t); return COLORS[t] || null; };
  const roles = []; // {i, hex, word}
  toks.forEach((t,i)=>{
    let c = colorAt(i); if(!c) return;
    const prev = toks[i-1];
    if(prev==='light'||prev==='pale'||prev==='pastel') c = mix(c,'#ffffff',.42);
    if(prev==='dark'||prev==='deep') c = mix(c,'#000000',.42);
    if(prev==='bright'||prev==='neon') c = mix(c,'#ffffff',.08);
    roles.push({ i, hex:c, word:t });
  });
  // assign colour roles by the noun that follows (stop at another colour, "and", "with" or a comma)
  const used = {};
  for(const r of roles){
    let role = null;
    for(let j=r.i+1;j<=r.i+4 && j<toks.length;j++){
      const t=toks[j]; if(colorAt(j)||t==='and'||t==='with'||t===',') break;
      if(PATTERNS[t] && PATTERNS[t]!=='solid' || ROLE_ACCENT.has(t)){ role='accent'; break; }
      if(ROLE_ADAPTER.has(t)){ role='adapter'; break; }
      if(SHAPES[t] && toks[j+1] && PATTERNS[toks[j+1]]) continue;
      if(ROLE_BASE.has(t) || SHAPES[t] || COVERS[t]){ role='base'; break; }
    }
    if(role && used[role]) role=null;
    if(!role) role = !used.base ? 'base' : !used.accent ? 'accent' : null;
    if(role){ d[role]=r.hex; used[role]=r.word; }
  }
  got.colors = used;
  toks.forEach((t,i)=>{
    const next = toks[i+1];
    if(SHAPES[t] && !(next && PATTERNS[next] && PATTERNS[next]!=='solid')){ if(!got.shape){ d.shape=SHAPES[t]; got.shape=t; } }
    if(PATTERNS[t] && !got.pattern){ d.pattern=PATTERNS[t]; got.pattern=t; if(t==='perforated'){ d.cutouts=true; got.cut=true; } }
    if(FINISHES[t] && (!got.finish || next==='finish')){ d.finish=FINISHES[t]; got.finish=t; }
    if(COVERS[t] && !got.coverage){ d.coverage=COVERS[t]; got.coverage=t; }
    if(CUT.has(t)){ d.cutouts=true; got.cut=true; }
    if(['dense','fine','tight','small','many'].includes(t)) d.density=3;
    if(['large','big','bold','coarse','wide','sparse'].includes(t) && got.pattern!==undefined) d.density=1;
    const known = colorAt(i)||SHAPES[t]||PATTERNS[t]||FINISHES[t]||COVERS[t]||CUT.has(t)||ROLE_ACCENT.has(t)||ROLE_ADAPTER.has(t)||ROLE_BASE.has(t)||STOP.has(t)||t===','||/^\d+$/.test(t)||t.length<3;
    if(!known && !unknown.includes(t)) unknown.push(t);
  });
  // sensible implications
  if(d.coverage==='frame') d.cutouts=false;
  if(got.colors && !used.base){
    if(d.finish==='wood') d.base = COLORS[got.finish] || COLORS.wood;
    else if(d.finish==='carbon') d.base='#1d2024';
    else if(got.finish==='chrome') d.base=COLORS.silver;
  }
  if(used.base==='skin' && !got.finish) d.finish='matte';
  if(used.base==='skin' && !got.shape) d.shape='natural';
  if(used.accent && !used.base && d.cutouts && ['lattice','hex','voronoi','waves'].includes(d.pattern)) d.base=d.accent;
  if(d.pattern==='camo' && used.accent && !used.base) d.base=mix(d.accent,'#2b2a1e',.6);
  if(!used.accent && d.pattern!=='solid') d.accent = lum(d.base)>.55 ? mix(d.base,'#000000',.55) : mix(d.base,'#ffffff',.55);
  return { design:d, got, unknown };
}

/* ---------- design text ---------- */
const cName = h => NAME_OF[h] || h;
function understood(d, got, unknown){
  const bits = [LABEL.shape[d.shape], LABEL.coverage[d.coverage]];
  if(d.coverage!=='none'){
    bits.push(`${cName(d.base)} body`);
    if(d.pattern!=='solid') bits.push(`${cName(d.accent)} ${LABEL.pattern[d.pattern].toLowerCase()}${d.cutouts?' (cut-outs)':''}`);
    bits.push(`${LABEL.finish[d.finish].toLowerCase()} finish`);
    if(d.text) bits.push(`text “${d.text}”`);
  }
  if(got && got.colors && got.colors.adapter) bits.push(`${cName(d.adapter)} adapters`);
  let h = `<b>What I understood:</b> ${bits.join(' · ')}`;
  if(unknown && unknown.length) h += `<span class="miss">Not used: ${unknown.slice(0,6).map(esc).join(', ')}</span>`;
  return h;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function estimate(d){
  if(d.coverage==='none') return 'No cover: 0 g, €0. Pylon and coupling stay fully exposed and reachable.';
  const W={full:180,half:110,front:100,frame:70}[d.coverage], C={full:[150,350],half:[110,260],front:[100,240],frame:[80,200]}[d.coverage];
  let w=W*({slim:.85,bulky:1.25,tube:1.05}[d.shape]||1); if(d.cutouts) w*=.65;
  let add=[50,150], how='painted';
  if(d.finish==='metallic'){ add=[80,200]; how='metallic paint'; }
  if(d.finish==='carbon'||d.finish==='wood'||d.pattern==='camo'){ add=[40,120]; how='hydro-dipped'; }
  const lo=C[0]+add[0], hi=C[1]+add[1];
  return `≈ ${Math.round(w/10)*10} g · €${lo}–${hi} as a 3D-printed shell, ${how}. Ends below the coupling, so adjustment stays reachable.`;
}

/* ---------- textures ---------- */
const TS = 1024;
function rng(seed){ let a=seed>>>0||1; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

// Draws the pattern "ink" in colour col. Returns 'struts' (ink is material) or 'holes' (ink is where holes go).
function drawPattern(g, d, col){
  const W=TS, H=TS, n=d.density, R=rng(d.seed);
  g.fillStyle=col; g.strokeStyle=col; g.lineCap='round'; g.lineJoin='round';
  switch(d.pattern){
    case 'lattice': {
      const cu=4+n*3, cw=W/cu, rows=Math.round(H/(cw*1.25)), rh=H/rows; g.lineWidth=cw*.13;
      for(let i=-rows-1;i<=cu+rows+1;i++){
        g.beginPath(); g.moveTo(i*cw,0); g.lineTo(i*cw+rows*cw,H); g.stroke();
        g.beginPath(); g.moveTo(i*cw,0); g.lineTo(i*cw-rows*cw,H); g.stroke();
      }
      return 'struts';
    }
    case 'hex': {
      const cu=2*(3+n*2), s=W/(1.5*cu), vh=Math.sqrt(3)*s, rows=Math.ceil(H/vh)+1; g.lineWidth=s*.22;
      for(let c=-1;c<=cu;c++) for(let r=-1;r<=rows;r++){
        const x=c*1.5*s, y=r*vh+((c%2+2)%2)*vh/2;
        g.beginPath(); for(let k=0;k<6;k++){ const a=k*Math.PI/3; g[k?'lineTo':'moveTo'](x+s*Math.cos(a), y+s*Math.sin(a)); } g.closePath(); g.stroke();
      }
      return 'struts';
    }
    case 'voronoi': {
      const N=Math.round(10*n*n+8), pts=[]; for(let i=0;i<N;i++) pts.push([R(),R()]);
      const res=320, img=new ImageData(res,res), c=hexN(col), cr=(c>>16)&255, cg=(c>>8)&255, cb=c&255;
      const wEdge=.14/Math.sqrt(N);
      for(let y=0;y<res;y++) for(let x=0;x<res;x++){
        const u=(x+.5)/res, v=(y+.5)/res; let d1=9,d2=9;
        for(const p of pts){ let dx=Math.abs(u-p[0]); dx=Math.min(dx,1-dx); const dy=v-p[1], dd=dx*dx+dy*dy; if(dd<d1){d2=d1;d1=dd;} else if(dd<d2) d2=dd; }
        const e=Math.sqrt(d2)-Math.sqrt(d1), a=Math.max(0,Math.min(1,(wEdge-e)/(wEdge*.35)+.5));
        const o=(y*res+x)*4; img.data[o]=cr; img.data[o+1]=cg; img.data[o+2]=cb; img.data[o+3]=a*255;
      }
      const tmp=document.createElement('canvas'); tmp.width=tmp.height=res; tmp.getContext('2d').putImageData(img,0,0);
      g.imageSmoothingEnabled=true; g.drawImage(tmp,0,0,W,H);
      // top/bottom edges of the cells
      return 'struts';
    }
    case 'stripes': {
      const cu=3+n*2, p=W/cu, bw=p*.38, sh=W*.18;
      for(let i=-2;i<=cu+2;i++){ g.beginPath(); g.moveTo(i*p,0); g.lineTo(i*p+bw,0); g.lineTo(i*p+bw+sh,H); g.lineTo(i*p+sh,H); g.closePath(); g.fill(); }
      return 'holes';
    }
    case 'waves': {
      const rows=4+n*2, rh=H/rows; g.lineWidth=rh*.28;
      for(let r=-1;r<=rows;r++){ g.beginPath(); for(let x=0;x<=W;x+=8){ const y=r*rh+rh/2+rh*.32*Math.sin(x/W*Math.PI*2*3); g[x?'lineTo':'moveTo'](x,y); } g.stroke(); }
      return 'struts';
    }
    case 'dots': {
      const cu=6+n*4, p=W/cu, rows=Math.round(H/(p*.87)), rh=H/rows, rad=p*.26;
      for(let r=0;r<rows;r++) for(let c=-1;c<=cu;c++){ g.beginPath(); g.arc(c*p+(r%2)*p/2, r*rh+rh/2, rad, 0, Math.PI*2); g.fill(); }
      return 'holes';
    }
    case 'camo': {
      const N=26*n; for(let i=0;i<N;i++){
        const x=R()*W, y=R()*H, rx=W*(.04+R()*.07)/ (n*.6+.6), ry=rx*(.5+R()*.6), a=R()*Math.PI;
        g.fillStyle = i%3===0 ? col : (i%3===1 ? mix(col,'#000000',.35) : mix(col,'#ffffff',.25));
        for(const off of [-W,0,W]){ g.beginPath(); g.ellipse(x+off,y,rx,ry,a,0,Math.PI*2); g.fill(); }
      }
      return 'none';
    }
  }
  return 'none';
}

function finishOverlay(g, d){
  const W=TS, H=TS;
  if(d.finish==='carbon'){
    const c=14; for(let y=0;y<H;y+=c) for(let x=0;x<W;x+=c){ const k=((x/c+Math.floor(y/c))>>1)%2; g.fillStyle=k?mix(d.base,'#ffffff',.12):mix(d.base,'#000000',.25); g.fillRect(x,y,c,c); }
  } else if(d.finish==='wood'){
    const R=rng(d.seed+3); for(let i=0;i<140;i++){ const x0=R()*W, a=4+R()*10, f=1+R()*3; g.strokeStyle=mix(d.base,'#000000',.15+R()*.25); g.lineWidth=1+R()*3; g.beginPath(); for(let y=0;y<=H;y+=16){ const x=x0+a*Math.sin(y/H*Math.PI*2*f+i); g[y?'lineTo':'moveTo'](x,y); } g.stroke(); }
  } else if(d.finish==='metallic'){
    const R=rng(d.seed+5); for(let i=0;i<500;i++){ g.strokeStyle=mix(d.base,R()>.5?'#ffffff':'#000000',.08); g.lineWidth=1; const x=R()*W; g.beginPath(); g.moveTo(x,0); g.lineTo(x,H); g.stroke(); }
  }
}

const Y0=85, Y1=362, Y0_=Y0, Y1_=Y1;
/* ---------- user picture ---------- */
const pic={ img:null, on:'cover', size:70, y:72, plate:true };
const COVER_CIRC=190, COVER_H=Y1_-Y0_; // mm, for aspect correction on the cover canvas
function picRect(W, H, mmW, mmH){ // size in % of the visible width (≈ ⅓ of the circumference), keeps aspect in mm
  const iw=pic.img.naturalWidth||pic.img.width, ih=pic.img.naturalHeight||pic.img.height;
  const wMM=(mmW/3)*pic.size/100*1.6, hMM=Math.min(wMM*ih/iw, mmH*.9);
  const w=hMM/(ih/iw)/mmW*W, h=hMM/mmH*H;
  return { w, h, cy: H*(.08+.84*(1-pic.y/100)) };
}
function drawPic(g, a, cx, W, H, mmW, mmH, plateCol){
  const r=picRect(W,H,mmW,mmH), x=cx-r.w/2, y=Math.min(Math.max(r.cy-r.h/2, 0), H-r.h);
  if(a){ a.fillStyle='#fff'; if(pic.plate) a.fillRect(x-12,y-12,r.w+24,r.h+24); else a.drawImage(pic.img,x,y,r.w,r.h); }
  if(pic.plate && plateCol){ g.fillStyle=plateCol; g.fillRect(x-12,y-12,r.w+24,r.h+24); }
  g.drawImage(pic.img,x,y,r.w,r.h);
}
const picOnCover=()=>pic.img && ['cover','coverback','wrap','both'].includes(pic.on);
const picOnSocket=()=>pic.img && ['socket','both'].includes(pic.on);

function makeTextures(d){
  const cc=document.createElement('canvas'), ac=document.createElement('canvas'); cc.width=cc.height=ac.width=ac.height=TS;
  const g=cc.getContext('2d'), a=ac.getContext('2d');
  g.fillStyle=d.base; g.fillRect(0,0,TS,TS); finishOverlay(g,d);
  const mode = d.pattern==='solid' ? 'none' : drawPattern(g,d,d.accent);
  // alpha: start with the material that exists
  const cut = d.cutouts && mode!=='none';
  a.fillStyle = (cut && mode==='struts') ? '#000' : '#fff'; a.fillRect(0,0,TS,TS);
  if(cut) drawPattern(a,{...d,pattern:d.pattern},mode==='struts'?'#fff':'#000');
  // solid rims top and bottom so the shell holds together
  if(cut || d.coverage==='frame'){ a.fillStyle='#fff'; a.fillRect(0,0,TS,TS*.07); a.fillRect(0,TS*.93,TS,TS*.07); g.fillStyle=d.base; g.fillRect(0,0,TS,TS*.07); g.fillRect(0,TS*.93,TS,TS*.07); }
  // coverage mask (u=0 is the back of the leg, u=.5 the front)
  const m=document.createElement('canvas'); m.width=m.height=TS; const mg=m.getContext('2d'); mg.fillStyle='#fff';
  if(d.coverage==='full'||d.coverage==='none') mg.fillRect(0,0,TS,TS);
  else if(d.coverage==='front') mg.fillRect(TS*.25,0,TS*.5,TS);
  else if(d.coverage==='half'){ mg.fillRect(0,0,TS*.25,TS); mg.fillRect(TS*.75,0,TS*.25,TS); }
  else if(d.coverage==='frame'){ mg.fillRect(0,0,TS,TS*.08); mg.fillRect(0,TS*.92,TS,TS*.08); mg.fillRect(0,TS*.46,TS,TS*.06); for(const u of [0,.25,.5,.75,1]) mg.fillRect(TS*(u-.025),0,TS*.05,TS); }
  if(d.coverage==='front'||d.coverage==='half'){ // solid border along the shell edges
    a.fillStyle='#fff'; for(const u of [.25,.75]) a.fillRect(TS*(u-.03),0,TS*.06,TS);
    g.fillStyle=d.base; for(const u of [.25,.75]) g.fillRect(TS*(u-.03),0,TS*.06,TS);
  }
  if(d.coverage==='frame'){ a.fillStyle='#fff'; a.fillRect(0,0,TS,TS); }
  if(pic.img && pic.on==='wrap'){ // tile the picture all round, replacing the pattern
    const iw=pic.img.naturalWidth, ih=pic.img.naturalHeight, n=Math.max(1,Math.round(6-pic.size/20)), tw=TS/n, th=tw*ih/iw*(COVER_CIRC/COVER_H);
    for(let y=0;y<TS;y+=th) for(let x=0;x<TS;x+=tw) g.drawImage(pic.img,x,y,tw,th);
    a.globalCompositeOperation='source-over'; a.fillStyle='#fff'; a.fillRect(0,0,TS,TS);
  }
  a.globalCompositeOperation='destination-in'; a.drawImage(m,0,0); a.globalCompositeOperation='source-over';
  // engraving / text on the front, with a solid plate behind it
  if(d.text && d.coverage!=='none'){
    const fs=d.text.length>6?70:110; g.font=`800 ${fs}px Archivo, Arial, sans-serif`; g.textAlign='center'; g.textBaseline='middle';
    const tw=Math.min(g.measureText(d.text).width, TS*.45), cy=TS*.62;
    // centre of the covered part: front for front shells and full covers, back (u=0, drawn at both edges) for calf shells
    for(const cx of d.coverage==='half'?[0,TS]:[TS*.5]){
      a.fillStyle='#fff'; a.fillRect(cx-tw/2-24, cy-fs*.7, tw+48, fs*1.4);
      if(cut){ g.fillStyle=d.base; g.fillRect(cx-tw/2-24, cy-fs*.7, tw+48, fs*1.4); }
      g.fillStyle = lum(d.base)>.5 ? mix(d.base,'#000000',.55) : mix(d.base,'#ffffff',.6);
      g.fillText(d.text, cx, cy, TS*.45);
    }
  }
  if(picOnCover() && pic.on!=='wrap' && d.coverage!=='none'){
    const back = pic.on==='coverback' || d.coverage==='half';
    for(const cx of back?[0,TS]:[TS*.5]) drawPic(g, a, cx, TS, TS, COVER_CIRC, COVER_H, d.base);
  }
  const map=new THREE.CanvasTexture(cc); map.colorSpace=THREE.SRGBColorSpace; map.anisotropy=4; map.wrapS=THREE.RepeatWrapping;
  const alpha=new THREE.CanvasTexture(ac); alpha.wrapS=THREE.RepeatWrapping;
  return { map, alpha };
}

/* ---------- geometry ---------- */
const bump=(v,p,w)=>Math.exp(-(((v-p)/w)**2));
function radius(shape, v, th){
  const back=(1+Math.cos(th))/2, front=1-back;
  let r, k;
  switch(shape){
    case 'slim': r=24+5*v+15*bump(v,.72,.3); k=.15; break;
    case 'bulky': r=32+8*v+34*bump(v,.68,.32); k=.3; break;
    case 'sporty': r=25+4*v+27*bump(v,.78,.2); k=.55*back; break;
    case 'tube': r=40; k=0; break;
    default: r=27+6*v+26*bump(v,.72,.28); k=.28;
  }
  return r*(1+k*back)*(1-.06*front);
}
function coverGeometry(shape){
  const geo = shape==='geometric';
  const nu=geo?9:72, nv=geo?7:48, pos=[], uv=[], idx=[];
  for(let j=0;j<=nv;j++){ const v=j/nv, y=Y0+v*(Y1-Y0);
    for(let i=0;i<=nu;i++){ const u=i/nu, th=u*Math.PI*2, r=radius(geo?'natural':shape,v,th)*(geo?1.06:1);
      pos.push(-r*Math.sin(th), y, -r*Math.cos(th)); uv.push(u,v); } }
  for(let j=0;j<nv;j++) for(let i=0;i<nu;i++){ const a=j*(nu+1)+i, b=a+1, c=a+nu+1, e=c+1; idx.push(a,b,c, b,e,c); }
  let g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
  if(geo) g=g.toNonIndexed();
  g.computeVertexNormals();
  if(!geo){ // smooth the seam normals
    const N=g.attributes.normal; for(let j=0;j<=nv;j++){ const a=j*(nu+1), b=a+nu; const x=(N.getX(a)+N.getX(b))/2, y=(N.getY(a)+N.getY(b))/2, z=(N.getZ(a)+N.getZ(b))/2; N.setXYZ(a,x,y,z); N.setXYZ(b,x,y,z); }
  }
  return g;
}
function material(d, tex){
  const p={ map:tex.map, alphaMap:tex.alpha, alphaTest:.5, side:THREE.DoubleSide, roughness:.5, metalness:0, clearcoat:0, clearcoatRoughness:.1 };
  ({ matte:()=>{p.roughness=.88}, satin:()=>{p.roughness=.5}, gloss:()=>{p.roughness=.22; p.clearcoat=1; p.clearcoatRoughness=.04},
     metallic:()=>{p.roughness=.32; p.metalness=.85}, carbon:()=>{p.roughness=.45; p.clearcoat=1; p.clearcoatRoughness=.06}, wood:()=>{p.roughness=.62; p.clearcoat=.4} })[d.finish]?.();
  return new THREE.MeshPhysicalMaterial(p);
}

/* ---------- scene ---------- */
let renderer, scene, camera, controls, cover, adapterMats=[], inited=false, sockMat=null;
const stage=$('dzStage'), canvas=$('dzCanvas');
function init(){
  inited=true;
  renderer=new THREE.WebGLRenderer({canvas, antialias:true, alpha:true, preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping;
  scene=new THREE.Scene();
  const pm=new THREE.PMREMGenerator(renderer); scene.environment=pm.fromScene(new RoomEnvironment(renderer),.04).texture;
  camera=new THREE.PerspectiveCamera(32,1,10,5000); camera.position.set(600,470,1050);
  controls=new OrbitControls(camera,canvas); controls.target.set(0,290,0); controls.enablePan=false; controls.minDistance=450; controls.maxDistance=1800; controls.update();
  controls.addEventListener('change',render);
  const key=new THREE.DirectionalLight(0xffffff,1.6); key.position.set(400,900,700); scene.add(key);
  scene.add(new THREE.HemisphereLight(0xffffff,0x334455,.5));
  const metal=new THREE.MeshPhysicalMaterial({color:0xb8bec5, metalness:.9, roughness:.3});
  const mk=(geo,mat,y)=>{ const m=new THREE.Mesh(geo,mat); m.position.y=y; scene.add(m); return m; };
  mk(new THREE.CylinderGeometry(15,15,300,32),metal,225);                       // pylon
  const ad=new THREE.MeshPhysicalMaterial({color:0x1f6fd1, metalness:.6, roughness:.35}); adapterMats.push(ad);
  mk(new THREE.CylinderGeometry(21,21,30,32),ad,68);                            // ankle adapter
  mk(new THREE.CylinderGeometry(30,24,26,6),ad,385);                            // coupling (pyramid side)
  mk(new THREE.CylinderGeometry(34,34,14,32),ad,405);                           // coupling (socket side)
  const sock=new THREE.MeshPhysicalMaterial({color:0x24292f, roughness:.4, clearcoat:1, side:THREE.DoubleSide});
  sockMat=new THREE.MeshPhysicalMaterial({color:0xffffff, roughness:.4, clearcoat:1, side:THREE.DoubleSide});
  mk(new THREE.CylinderGeometry(72,46,190,48,1,true,Math.PI),sockMat,507);     // socket wall (u=.5 = front)
  mk(new THREE.SphereGeometry(46,32,12,0,Math.PI*2,Math.PI/2,Math.PI/2),sock,412); // socket bottom
  const foot=new THREE.Mesh(new RoundedBoxGeometry(92,52,250,4,18),new THREE.MeshStandardMaterial({color:0x5d656d, roughness:.75})); foot.position.set(0,28,55); scene.add(foot);
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(220,48),new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:.25})); shadow.rotation.x=-Math.PI/2; shadow.position.y=1; scene.add(shadow);
  resize(); build();
}
function resize(){ if(!renderer) return; const w=stage.clientWidth, h=stage.clientHeight; if(!w||!h) return; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); render(); }
function render(){ if(renderer) renderer.render(scene,camera); }

/* ---------- state + UI ---------- */
let design={...DEFAULTS};
let pending=false;
function build(){
  if(!inited) return;
  if(cover){ scene.remove(cover); cover.geometry.dispose(); cover.material.map?.dispose(); cover.material.alphaMap?.dispose(); cover.material.dispose(); cover=null; }
  if(design.coverage!=='none'){
    const geo=coverGeometry(design.shape), mat=material(design, makeTextures(design));
    if(design.shape==='geometric') mat.flatShading=true;
    cover=new THREE.Mesh(geo,mat); scene.add(cover);
  }
  adapterMats.forEach(m=>m.color.set(design.adapter));
  sockMat.map?.dispose(); sockMat.map=null;
  { const c=document.createElement('canvas'); c.width=1024; c.height=512; const g=c.getContext('2d'); g.fillStyle='#24292f'; g.fillRect(0,0,1024,512);
    if(picOnSocket()) drawPic(g, null, 512, 1024, 512, 2*Math.PI*60, 190, null);
    const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; sockMat.map=t; sockMat.needsUpdate=true; }
  render();
}
function schedule(){ if(pending) return; pending=true; requestAnimationFrame(()=>{ pending=false; build(); $('dzEst').textContent=estimate(design); }); }

const CTL=[
  ['shape','Shape','sel',LABEL.shape],['coverage','Coverage','sel',LABEL.coverage],
  ['pattern','Pattern','sel',LABEL.pattern],['finish','Finish','sel',LABEL.finish],
  ['base','Body colour','col'],['accent','Pattern colour','col'],
  ['adapter','Adapter colour','col'],['text','Text / initials','txt'],
  ['density','Pattern size (big → fine)','rng'],['cutouts','Cut-outs (see-through)','chk']
];
function buildControls(){
  const box=$('dzCtl');
  box.innerHTML=CTL.map(([k,l,t,o])=>{
    const id='dz_'+k;
    if(t==='sel') return `<label>${l}<select id="${id}">${Object.entries(o).map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select></label>`;
    if(t==='col') return `<label>${l}<input type="color" id="${id}"></label>`;
    if(t==='txt') return `<label>${l}<input type="text" id="${id}" maxlength="12" placeholder="e.g. NK"></label>`;
    if(t==='rng') return `<label>${l}<input type="range" id="${id}" min="1" max="3" step="1"></label>`;
    return `<label class="chk"><input type="checkbox" id="${id}">${l}</label>`;
  }).join('');
  CTL.forEach(([k,,t])=>{ const el=$('dz_'+k); el.addEventListener('input',()=>{
    design[k] = t==='chk' ? el.checked : t==='rng' ? +el.value : el.value; schedule();
    $('dzUnd').innerHTML=understood(design,null,null);
  }); });
}
function syncControls(){ CTL.forEach(([k,,t])=>{ const el=$('dz_'+k); if(t==='chk') el.checked=!!design[k]; else el.value=design[k]; }); }

function sanitize(o){
  const d={...DEFAULTS};
  for(const k of ['shape','coverage','pattern','finish']) if(o[k] in LABEL[k]) d[k]=o[k];
  for(const k of ['base','accent','adapter']) if(typeof o[k]==='string' && okHex(o[k])) d[k]=normHex(o[k]);
  if(typeof o.text==='string') d.text=o.text.slice(0,12);
  d.cutouts=!!o.cutouts; d.density=Math.min(3,Math.max(1,Math.round(+o.density||2))); d.seed=Math.round(+o.seed||7);
  return d;
}
function generate(){
  const raw=$('dzPrompt').value.trim(); if(!raw) return;
  if(raw.startsWith('{')){
    try{ design=sanitize(JSON.parse(raw)); $('dzUnd').innerHTML='<b>Loaded design JSON:</b> '+understood(design).replace(/^<b>What I understood:<\/b> /,''); }
    catch{ $('dzUnd').innerHTML='<b>That JSON could not be read.</b> Check the brackets and quotes.'; return; }
  } else {
    const r=parsePrompt(raw); design=r.design; $('dzUnd').innerHTML=understood(design,r.got,r.unknown);
  }
  syncControls(); schedule();
}

const EXAMPLES=[
  'slim matte black calf with orange geometric lattice and a gloss finish',
  'natural skin-tone calf, matte, matching the other leg',
  'sporty white front shell with red racing stripes and red adapters',
  'carbon fibre half shell with initials "NK"',
  'bulky navy cover with light blue hex cut-outs',
  'open frame in brushed silver with gold adapters',
  'teal voronoi see-through calf, glossy'
];
function setupUI(){
  buildControls();
  $('dzChips').innerHTML=EXAMPLES.map(e=>`<button type="button">${esc(e)}</button>`).join('');
  $('dzChips').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{ $('dzPrompt').value=EXAMPLES[i]; generate(); });
  $('dzGo').onclick=generate;
  $('dzPrompt').addEventListener('keydown',e=>{ if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); generate(); } });
  $('dzPng').onclick=()=>{
    if(!renderer) return; render();
    const a=document.createElement('a'); a.href=renderer.domElement.toDataURL('image/png'); a.download='free-align-cover.png'; a.click();
  };
  $('dzJson').onclick=()=>{
    const t=JSON.stringify(design,null,1), b=$('dzJson');
    const done=m=>{ b.textContent=m; setTimeout(()=>b.textContent='Copy design JSON',1600); };
    if(navigator.clipboard) navigator.clipboard.writeText(t).then(()=>done('Copied'),()=>{ $('dzPrompt').value=t; done('Shown in box'); });
    else { $('dzPrompt').value=t; done('Shown in box'); }
  };
  const box=$('dzPic'), upd=()=>{ pic.on=$('dzImgOn').value; pic.size=+$('dzImgSize').value; pic.y=+$('dzImgY').value; pic.plate=$('dzImgPlate').checked; schedule(); };
  ['dzImgOn','dzImgSize','dzImgY','dzImgPlate'].forEach(id=>$(id).addEventListener('input',upd));
  $('dzImg').addEventListener('change',e=>{
    const f=e.target.files[0]; if(!f || !f.type.startsWith('image/')) return;
    const url=URL.createObjectURL(f), im=new Image();
    im.onload=()=>{ // downscale big photos so textures stay light
      const k=Math.min(1, 1024/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*k); c.height=Math.round(im.height*k);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(url);
      const out=new Image(); out.onload=()=>{ pic.img=out; box.classList.add('on'); $('dzImgDel').hidden=false; $('dzImgName').textContent=f.name+' · change'; upd(); }; out.src=c.toDataURL('image/png');
    };
    im.onerror=()=>{ $('dzImgName').textContent='That file could not be read as a picture.'; };
    im.src=url;
  });
  $('dzImgDel').onclick=()=>{ pic.img=null; $('dzImg').value=''; box.classList.remove('on'); $('dzImgDel').hidden=true; $('dzImgName').textContent='Upload a picture (logo, photo, drawing)'; schedule(); };
  generate();
}

setupUI();
new ResizeObserver(()=>{ if(stage.clientWidth>0){ if(!inited) init(); else resize(); } }).observe(stage);
window.__dz={ parsePrompt, pic, schedule, get design(){ return design; } };
