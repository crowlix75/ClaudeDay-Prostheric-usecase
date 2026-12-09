// Prompt-driven cover designer for the Customization tab.
// Static only: the prompt is parsed with a keyword vocabulary, no AI service.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const $ = id => document.getElementById(id);

/* ---------- vocabulary ---------- */
const COLORS = {
  black:'#111214', white:'#f4f5f6', grey:'#8b939c', silver:'#c4c9cf', charcoal:'#33383d', graphite:'#3a3f45', anthracite:'#2f3337',
  titanium:'#8e9399', steel:'#7d858d', gunmetal:'#4a4f55', ivory:'#f3ecd8', offwhite:'#ece9e2', pearl:'#ece8e1', snow:'#fafafa',
  red:'#d42a24', crimson:'#b3152b', scarlet:'#e0251b', ruby:'#a3122e', cherry:'#b0122f', wine:'#6b1a2b', burgundy:'#6e1427', maroon:'#6b1a1a',
  orange:'#ff6a13', tangerine:'#ff8a1f', amber:'#ffb000', peach:'#ffb48a', apricot:'#fbb57a', salmon:'#f58b74', coral:'#ff6f61', rust:'#a6461d', terracotta:'#c0603f',
  yellow:'#ffd21f', lemon:'#fff04a', mustard:'#d7a41c', gold:'#d4a62a', bronze:'#a86b32', copper:'#b8643a', brass:'#b5953a',
  brown:'#6f4a2f', chocolate:'#4a2c1a', coffee:'#5b3a29', caramel:'#b5732f', tan:'#c8a27a', beige:'#d9c6a5', sand:'#d6c08f', cream:'#f1e6cc', khaki:'#b5a77a',
  olive:'#6b7330', army:'#4b5320', forest:'#1e5631', emerald:'#119157', green:'#1f9a4b', lime:'#8fd400', mint:'#98e2c0', sage:'#9caf88', jade:'#2a9d78',
  teal:'#13827f', turquoise:'#1fc3c0', aqua:'#1fd6d0', cyan:'#14c8e6', skyblue:'#69b7ff', babyblue:'#a8d4ff', blue:'#1f6fd1', cobalt:'#1f4fc2',
  royal:'#2348c8', sapphire:'#1b3f9c', denim:'#3b5f8f', navy:'#14254d', midnight:'#0f1a33', indigo:'#3a2f8f', petrol:'#155e6e',
  purple:'#6b3fb8', violet:'#7a44d6', lavender:'#b9a3e8', lilac:'#c4a6e0', plum:'#6e2b62', mauve:'#b07a9e',
  magenta:'#d1198a', fuchsia:'#e0249a', pink:'#f27bb0', hotpink:'#ff2f92', rose:'#e26d8a', blush:'#f2b8c0',
  skin:'#e0b896', fairskin:'#f0cfb4', darkskin:'#8d5a3b', oliveskin:'#c49a6c',
  wood:'#9c6a3c', walnut:'#5e3b22', oak:'#b8864f', bamboo:'#d8b979', cherrywood:'#8b3f22',
  neongreen:'#39ff14', neonpink:'#ff2fa0', neonyellow:'#e7ff1f', neonorange:'#ff5e00', neonblue:'#1f51ff'
};
const PATTERNS = {
  lattice:'lattice', mesh:'lattice', grid:'lattice', trellis:'lattice', diamond:'lattice', net:'lattice', crisscross:'lattice', argyle:'lattice', weave:'lattice', woven:'lattice',
  voronoi:'voronoi', organic:'voronoi', cell:'voronoi', cellular:'voronoi', bone:'voronoi', bubble:'voronoi', biomimetic:'voronoi', cracked:'voronoi', leaf:'voronoi', veins:'voronoi', giraffe:'voronoi',
  hex:'hex', hexagon:'hex', hexagonal:'hex', honeycomb:'hex', bee:'hex',
  stripe:'stripes', stripes:'stripes', striped:'stripes', stripy:'stripes', line:'stripes', pinstripe:'stripes', zebra:'stripes', tiger:'stripes', candy:'stripes', diagonal:'stripes',
  wave:'waves', waves:'waves', wavy:'waves', flow:'waves', flowing:'waves', ripple:'waves', swirl:'waves', water:'waves', ocean:'waves', sea:'waves', curve:'waves', curvy:'waves',
  dot:'dots', dots:'dots', dotted:'dots', spot:'dots', spotted:'dots', polka:'dots', perforated:'dots', circle:'dots', leopard:'dots', dalmatian:'dots', bubbly:'dots',
  camo:'camo', camouflage:'camo', military:'camo', blotch:'camo', splatter:'camo', marble:'camo', marbled:'camo',
  solid:'solid', plain:'solid', clean:'solid', uni:'solid', simple:'solid'
};
const SHAPES = {
  slim:'slim', thin:'slim', sleek:'slim', narrow:'slim', slender:'slim', minimal:'slim', minimalist:'slim', elegant:'slim', delicate:'slim',
  natural:'natural', realistic:'natural', anatomical:'natural', lifelike:'natural', matching:'natural', mirrored:'natural', normal:'natural', human:'natural',
  bulky:'bulky', chunky:'bulky', robust:'bulky', heavy:'bulky', strong:'bulky', massive:'bulky', thick:'bulky', armour:'bulky', armor:'bulky',
  geometric:'geometric', faceted:'geometric', lowpoly:'geometric', angular:'geometric', polygonal:'geometric', crystal:'geometric', origami:'geometric', edgy:'geometric',
  sporty:'sporty', athletic:'sporty', dynamic:'sporty', aero:'sporty', aerodynamic:'sporty', muscular:'sporty', racing:'sporty', sport:'sporty', running:'sporty', runner:'sporty',
  tube:'tube', cylinder:'tube', cylindrical:'tube', straight:'tube', pipe:'tube', column:'tube'
};
const FINISHES = {
  matte:'matte', matt:'matte', flat:'matte', rubber:'matte', rubberised:'matte', rubberized:'matte', soft:'matte', velvet:'matte', suede:'matte', powder:'matte',
  satin:'satin', silk:'satin', silky:'satin', eggshell:'satin', semigloss:'satin',
  gloss:'gloss', glossy:'gloss', shiny:'gloss', shine:'gloss', polished:'gloss', lacquer:'gloss', lacquered:'gloss', piano:'gloss', glass:'gloss', wet:'gloss', ceramic:'gloss',
  metallic:'metallic', metal:'metallic', chrome:'metallic', brushed:'metallic', anodised:'metallic', anodized:'metallic', pearlescent:'metallic', glitter:'metallic', sparkle:'metallic', sparkly:'metallic', mirror:'metallic',
  carbon:'carbon', wood:'wood', wooden:'wood', woodgrain:'wood', timber:'wood'
};
const COVERS = {
  full:'full', fullcover:'full', complete:'full', wraparound:'full', closed:'full', whole:'full', entire:'full',
  half:'half', halfshell:'half', back:'half', rear:'half', posterior:'half',
  front:'front', frontshell:'front', shin:'front', shinguard:'front', anterior:'front', fairing:'front',
  openframe:'frame', frame:'frame', skeleton:'frame', exo:'frame', exoskeleton:'frame', cage:'frame', ribs:'frame', ribbed:'frame', robotic:'frame',
  nocover:'none', bare:'none', exposed:'none', naked:'none', uncovered:'none'
};
// whole looks: palette + pattern + finish + shape (applied first, explicit words win)
const THEMES = {
  ocean:{base:'#0e4c7a',accent:'#39c6d8',pattern:'waves',finish:'gloss'}, beach:{base:'#e8d2a6',accent:'#2bb3c9',pattern:'waves',finish:'satin'},
  forest:{base:'#1e5631',accent:'#8fbf5a',pattern:'voronoi',finish:'matte'}, jungle:{base:'#1f4d2b',accent:'#9ad14b',pattern:'camo',finish:'matte'},
  nature:{base:'#5e7f3a',accent:'#c8dba0',pattern:'voronoi',finish:'matte'}, desert:{base:'#d2b07a',accent:'#8a5a32',pattern:'camo',finish:'matte'},
  sunset:{base:'#ff6a3d',accent:'#7a2d8c',pattern:'waves',finish:'gloss'}, fire:{base:'#c41e12',accent:'#ffb000',pattern:'waves',finish:'gloss'}, flame:{base:'#c41e12',accent:'#ffb000',pattern:'waves',finish:'gloss'},
  ice:{base:'#d8f1ff',accent:'#6cb8e6',pattern:'geometric',finish:'gloss',shape:'geometric'}, frozen:{base:'#d8f1ff',accent:'#6cb8e6',finish:'gloss',shape:'geometric'},
  galaxy:{base:'#120d2e',accent:'#b38cff',pattern:'dots',finish:'gloss'}, space:{base:'#0d1026',accent:'#9fb4ff',pattern:'dots',finish:'gloss'}, night:{base:'#0f1a33',accent:'#ffd21f',pattern:'dots',finish:'satin'},
  futuristic:{base:'#e9edf2',accent:'#1fb6ff',pattern:'hex',finish:'gloss',shape:'geometric'}, scifi:{base:'#e9edf2',accent:'#1fb6ff',pattern:'hex',finish:'gloss',shape:'geometric'},
  cyberpunk:{base:'#16121f',accent:'#ff2fa0',pattern:'lattice',finish:'gloss',shape:'geometric'}, robot:{base:'#c4c9cf',accent:'#33383d',pattern:'hex',finish:'metallic',coverage:'frame'},
  tech:{base:'#2a2f36',accent:'#1fb6ff',pattern:'hex',finish:'satin'}, industrial:{base:'#5a6068',accent:'#ffb000',pattern:'stripes',finish:'metallic'},
  luxury:{base:'#111214',accent:'#d4a62a',pattern:'lattice',finish:'gloss'}, elegant:{base:'#111214',accent:'#d4a62a',finish:'gloss'}, classy:{base:'#14254d',accent:'#c4c9cf',finish:'satin'},
  retro:{base:'#f1e6cc',accent:'#d4572a',pattern:'stripes',finish:'satin'}, vintage:{base:'#e4d3b0',accent:'#7a4b2a',pattern:'stripes',finish:'satin'},
  sport:{base:'#f4f5f6',accent:'#d42a24',pattern:'stripes',finish:'gloss',shape:'sporty'}, racing:{base:'#f4f5f6',accent:'#d42a24',pattern:'stripes',finish:'gloss',shape:'sporty'},
  superhero:{base:'#1f3fae',accent:'#d42a24',pattern:'hex',finish:'gloss',shape:'sporty'}, pirate:{base:'#2a1d14',accent:'#d4a62a',pattern:'stripes',finish:'wood'},
  candy:{base:'#ffd1e6',accent:'#ff2f92',pattern:'stripes',finish:'gloss'}, unicorn:{base:'#f3d9ff',accent:'#7fd6ff',pattern:'waves',finish:'metallic'},
  rainbow:{base:'#ffd21f',accent:'#6b3fb8',pattern:'stripes',finish:'gloss'}, party:{base:'#ff2f92',accent:'#ffd21f',pattern:'dots',finish:'gloss'},
  military:{base:'#4b5320',accent:'#2e2a1d',pattern:'camo',finish:'matte'}, stealth:{base:'#1b1d20',accent:'#33383d',pattern:'hex',finish:'matte',shape:'geometric'},
  nordic:{base:'#f1ece4',accent:'#3a5a7a',pattern:'dots',finish:'matte'}, zen:{base:'#e9e3d5',accent:'#6f7a5a',pattern:'waves',finish:'matte'},
  tiger:{base:'#ff8a1f',accent:'#111214',pattern:'stripes',finish:'satin'}, zebra:{base:'#f4f5f6',accent:'#111214',pattern:'stripes',finish:'satin'},
  leopard:{base:'#d9a75a',accent:'#3a2414',pattern:'dots',finish:'satin'}, giraffe:{base:'#f1d9a6',accent:'#9a5a24',pattern:'voronoi',finish:'satin'}, bee:{base:'#ffd21f',accent:'#111214',pattern:'hex',finish:'gloss'},
  stone:{base:'#9a958c',accent:'#6a665e',pattern:'camo',finish:'matte'}, marble:{base:'#eeeeea',accent:'#9aa0a6',pattern:'camo',finish:'gloss'}, concrete:{base:'#a3a29d',accent:'#7f7e79',pattern:'dots',finish:'matte'}
};
const CUT = new Set(['cutouts','cutout','open','seethrough','hole','holes','vent','vents','vented','airy','ventilated','openwork','pierced','transparent','breathable','perforated','lightweight']);
const ROLE_ACCENT = new Set(['accent','accents','detail','details','trim','highlight','highlights','pattern','print','lining','edge','edges','line','lines','stripe','stripes','dot','dots','spot','spots','lattice','mesh','hex','hexagon','wave','waves','cell','cells','camo','grid','net','second','secondary']);
const ROLE_ADAPTER = new Set(['adapter','adapters','pyramid','coupling','clamp','clamps','hardware','fitting','fittings','metalwork','connector','connectors','joint','screws','pylon']);
const ROLE_SOCKET = new Set(['socket','sockets','cup','liner','top']);
const ROLE_BASE = new Set(['calf','cover','shell','body','base','leg','sleeve','fairing','background','main','skin','surface','everything','whole','it','overall','primary']);
const NEG = new Set(['no','without','remove','not','none','drop','delete','lose','skip','minus','nothing','less']);
const EDIT = new Set(['make','change','set','turn','add','remove','more','less','bigger','smaller','larger','finer','now','also','and','but','put','swap','replace','without','no','use','switch','try','keep','just','only','same','then','shinier','glossier','matter','darker','lighter','brighter','paint','give','increase','decrease','drop']);
const STOP = new Set(['a','an','the','with','and','of','in','on','for','to','my','me','i','it','its','that','this','is','be','some','very','really','bit','little','lot','plus','style','styled','look','looking','finish','finished','colour','color','coloured','colored','tone','tones','like','please','make','design','want','give','prosthesis','prosthetic','below','knee','lower','also','but','has','have','using','made','from','light','dark','pale','deep','bright','neon','shape','shaped','engraved','engraving','initials','text','name','or','as','at','by','all','over','around','paint','painted','other','one','side','just','only','sound','same','new','nice','cool','would','could','should','can','something','kind','sort','looks','feel','feeling','theme','themed','inspired','vibe','vibes','mood','we','you','your','our','into','onto','up','down','so','too','much','them','they','are','was','were','will','some','any','want','wanted','need','let','lets','us','gives','write','written','reading','saying','says','printed','picture','photo','image','logo','pic','everywhere','both','instead','again','reset','scratch','start','fresh','new','pastel','vivid','mixed','mix','two','tone','duo','colours','colors','more','less','bigger','smaller','larger','finer','denser','pattern','patterns','big','large','small','tiny','fine','dense','sparse','bold','coarse','medium','random','shuffle','another','different','variation','version','change','set','turn','put','swap','replace','use','switch','try','keep','then','is','are']);
const PHRASES = [
  [/low[\s-]?poly/g,'lowpoly'],[/see[\s-]?through/g,'seethrough'],[/cut[\s-]?outs?/g,'cutouts'],[/carbon[\s-]?fib(?:re|er)s?/g,'carbon'],
  [/open[\s-]?frame/g,'openframe'],[/front[\s-]?shell/g,'frontshell'],[/(?:half|calf|back)[\s-]?shell/g,'halfshell'],[/full[\s-]?cover/g,'fullcover'],[/shin[\s-]?guard/g,'shinguard'],
  [/(?:fair|light|pale)[\s-]?skin(?:[\s-]?(?:tone|toned))?/g,'fairskin'],[/(?:dark|deep|brown)[\s-]?skin(?:[\s-]?(?:tone|toned))?/g,'darkskin'],[/olive[\s-]?skin(?:[\s-]?(?:tone|toned))?/g,'oliveskin'],
  [/skin[\s-]?(?:tone|toned|coloured|colored|match(?:ed|ing)?|colour|color)/g,'skin'],[/(?:match(?:ing)?|like) (?:the |my )?(?:other|sound|real) leg/g,'skin natural'],
  [/polka[\s-]?dots?/g,'dots'],[/sky[\s-]?blue/g,'skyblue'],[/baby[\s-]?blue/g,'babyblue'],[/navy[\s-]?blue/g,'navy'],[/royal[\s-]?blue/g,'royal'],[/midnight[\s-]?blue/g,'midnight'],
  [/hot[\s-]?pink/g,'hotpink'],[/racing[\s-]?stripes?/g,'racing stripes'],[/no[\s-]?cover/g,'nocover'],[/wood[\s-]?grain/g,'woodgrain'],[/cherry[\s-]?wood/g,'cherrywood'],
  [/neon[\s-]?(green|pink|yellow|orange|blue)/g,'neon$1'],[/(?:dark|charcoal)[\s-]?gr[ae]y/g,'charcoal'],[/light[\s-]?gr[ae]y/g,'lightgrey'],[/off[\s-]?white/g,'offwhite'],
  [/army[\s-]?green/g,'army'],[/forest[\s-]?green/g,'forest'],[/wrap[\s-]?around/g,'wraparound'],[/open[\s-]?work/g,'openwork'],[/sci[\s-]?fi/g,'scifi'],[/cyber[\s-]?punk/g,'cyberpunk'],
  [/semi[\s-]?gloss/g,'semigloss'],[/grey|gray/g,'grey'],[/colou?rful/g,'rainbow'],[/start (?:over|again|fresh)|from scratch|brand new/g,'reset'],
  [/(?:all|every)[\s-]?(?:round|around|over)/g,'allround']
];
COLORS.lightgrey='#c9ced3';
const THEME_ONLY = new Set(Object.keys(THEMES).filter(k=>!(k in PATTERNS)&&!(k in SHAPES)&&!(k in COLORS)));

const DEFAULTS = { shape:'natural', coverage:'full', base:'#d9dde2', accent:'#1f6fd1', adapter:'#1f6fd1', socket:'#24292f', finish:'satin', pattern:'solid', cutouts:false, density:2, text:'', seed:7 };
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
// any CSS colour name (e.g. "tomato", "seagreen") via the browser
const cssCtx = typeof document!=='undefined' ? document.createElement('canvas').getContext('2d') : null;
const CSS_SKIP = new Set(['transparent','currentcolor','inherit','initial','unset','none','auto']);
function cssColor(w){
  if(!cssCtx || CSS_SKIP.has(w) || w.length<3 || /^\d/.test(w)) return null;
  cssCtx.fillStyle='#010203'; cssCtx.fillStyle=w; const a=cssCtx.fillStyle;
  cssCtx.fillStyle='#030201'; cssCtx.fillStyle=w; const b=cssCtx.fillStyle;
  return a===b && a.startsWith('#') ? a : null;
}

/* ---------- typo tolerance ---------- */
const VOCAB = [...new Set([...Object.keys(COLORS),...Object.keys(PATTERNS),...Object.keys(SHAPES),...Object.keys(FINISHES),...Object.keys(COVERS),...Object.keys(THEMES),...CUT,...ROLE_ACCENT,...ROLE_ADAPTER,...ROLE_SOCKET,...ROLE_BASE])];
function lev(a,b){ if(Math.abs(a.length-b.length)>2) return 9; const d=[...Array(b.length+1).keys()];
  for(let i=1;i<=a.length;i++){ let p=d[0]; d[0]=i; for(let j=1;j<=b.length;j++){ const t=d[j]; d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1)); p=t; } } const k=d[b.length];
  // count one swapped pair of letters as a single typo
  if(k===2 && a.length===b.length){ const x=[...a].map((c,i)=>c!==b[i]?i:-1).filter(i=>i>=0); if(x.length===2 && x[1]===x[0]+1 && a[x[0]]===b[x[1]] && a[x[1]]===b[x[0]]) return 1; } return k; }
const known = t => t in COLORS||t in PATTERNS||t in SHAPES||t in FINISHES||t in COVERS||t in THEMES||CUT.has(t)||ROLE_ACCENT.has(t)||ROLE_ADAPTER.has(t)||ROLE_SOCKET.has(t)||ROLE_BASE.has(t);
function normTok(t){
  if(t[0]==='#'||known(t)||STOP.has(t)||NEG.has(t)||t.length<4) return t;
  for(const s of [t.replace(/ies$/,'y'),t.replace(/es$/,''),t.replace(/s$/,''),t.replace(/ish$/,''),t.replace(/y$/,'')]) if(s!==t && known(s)) return s;
  if(cssColor(t)) return t;
  let best=null, bd=9; for(const v of VOCAB){ const k=lev(t,v); if(k<bd){ bd=k; best=v; } }
  return (bd===1 && t.length>=4) || (bd===2 && t.length>=7) ? best : t;
}

/* ---------- prompt parser ---------- */
// prev = the current design: short or edit-style prompts change only what they mention
export function parsePrompt(raw, prev){
  const lower = raw.toLowerCase();
  let s0 = ' '+lower+' ';
  for(const [re,rep] of PHRASES) s0 = s0.replace(re,rep);
  const firstWords = s0.trim().split(/\s+/);
  const reset = /\breset\b/.test(s0);
  const picOnly = /^(?:(?:put|place|add|show)\s+)?(?:my|the|a|our)?\s*(?:picture|photo|image|logo|pic|drawing)\b/.test(s0.trim());
  const edit = !!prev && !reset && (EDIT.has(firstWords[0]) || firstWords.length<=3 || picOnly);
  const d = edit ? { ...prev } : { ...DEFAULTS, seed: Math.floor(Math.random()*9999) };
  const got = { colors:{} }; const changes = [];
  let text = raw;
  // engraving text: quoted, or after initials / monogram / name / text / write
  let m = text.match(/["“”‘’']([^"“”‘’']{1,16})["“”‘’']/);
  if(!m) m = text.match(/\b(?:initials?|monogram|engrav\w*|text|name|letters?|reading|saying|says|write|writing|number)\s*(?:of|with|is|:|=)?\s*([A-Za-z0-9&.\-]{1,12})\b/i);
  if(m && !STOP.has(m[1].toLowerCase()) && !NEG.has(m[1].toLowerCase())){ d.text = m[1].trim(); got.text = true; text = text.replace(m[0],' '); s0 = s0.replace(m[0].toLowerCase(),' '); }
  let toks = s0.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|[a-z0-9]+(?:-[a-z0-9]+)*|,|\./g) || [];
  toks = toks.flatMap(t => (t.includes('-') && !(t in COLORS)) ? t.split('-') : [t]).map(normTok);
  const negAt = i => { for(let k=i-1;k>=Math.max(0,i-3);k--){ const t=toks[k]; if(NEG.has(t)) return true; if(t===','||t==='.'||t==='and'||t==='with'||t==='but') return false; } return false; };
  // themes first
  toks.forEach((t,i)=>{ if(THEMES[t] && !negAt(i) && (THEME_ONLY.has(t) || !got.theme)){ if(got.theme && !THEME_ONLY.has(t)) return; const th=THEMES[t]; for(const k in th) if(k in d && !(k==='pattern'&&th[k]==='geometric')) d[k]=th[k]; got.theme=t; } });
  // colours with modifiers; adjacent words may form a CSS colour ("sea green")
  const colorAt = i => { const t=toks[i]; if(!t) return null; if(t[0]==='#' && okHex(t)) return normHex(t); if(COLORS[t]) return COLORS[t]; if(STOP.has(t)||NEG.has(t)||known(t)) return null; return cssColor(t); };
  const roles = [];
  for(let i=0;i<toks.length;i++){
    let c=null, w=toks[i], span=1;
    const pair = toks[i+1] && /^[a-z]+$/.test(toks[i]) && /^[a-z]+$/.test(toks[i+1]) && !['light','dark','pale','deep','bright','neon'].includes(toks[i]) ? cssColor(toks[i]+toks[i+1]) : null;
    if(pair && !COLORS[toks[i]]){ c=pair; w=toks[i]+' '+toks[i+1]; span=2; }
    else c=colorAt(i);
    if(!c) continue;
    const pv=toks[i-1];
    if(['light','pale','pastel','soft'].includes(pv)) c=mix(c,'#ffffff',.42), w=pv+' '+w;
    if(['dark','deep'].includes(pv)) c=mix(c,'#000000',.42), w=pv+' '+w;
    if(['bright','vivid','neon'].includes(pv)) c=mix(c,'#ffffff',.08);
    roles.push({ i, end:i+span-1, hex:c, word:w }); i+=span-1;
  }
  const roleOf = t => ROLE_ADAPTER.has(t)?'adapter':ROLE_SOCKET.has(t)?'socket':(PATTERNS[t]&&PATTERNS[t]!=='solid')||ROLE_ACCENT.has(t)?'accent':(ROLE_BASE.has(t)||SHAPES[t]||COVERS[t]||FINISHES[t]==='carbon')?'base':null;
  const isColorIdx = j => roles.some(r=>j>=r.i&&j<=r.end);
  for(const r of roles){
    let role=null;
    // forward: "<colour> [shape] <noun>"
    for(let j=r.end+1;j<=r.end+4 && j<toks.length;j++){
      const t=toks[j]; if(isColorIdx(j)||t==='and'||t==='with'||t===','||t==='.'||t==='on'||t==='in') break;
      const ro=roleOf(t); if(ro){ role=ro; if(ro!=='base') break; }
    }
    // backward: "<noun> in|to|= <colour>", "<noun> <colour>", "make the <noun> <colour>"
    if(!role){
      for(let j=r.i-1, hop=0; j>=0 && hop<4; j--, hop++){
        const t=toks[j]; if(isColorIdx(j)||t===','||t==='.') break;
        if(['in','to','is','are','be','=','into','of','colour','color','coloured','colored','painted','paint'].includes(t)) continue;
        if(t==='the'||t==='my'||t==='its') continue;
        const ro=roleOf(t); if(ro){ role=ro; } break;
      }
    }
    if(role && got.colors[role] && role!=='base' && role!=='accent') role=null;
    if(role==='base' && got.colors.base) role = got.colors.accent ? null : 'accent';
    if(role==='accent' && got.colors.accent) role = null;
    if(!role) role = !got.colors.base ? 'base' : !got.colors.accent ? 'accent' : !got.colors.adapter ? 'adapter' : null;
    if(role){ d[role]=r.hex; got.colors[role]=r.word; changes.push(`${role==='base'?'body':role==='accent'?'pattern':role} ${r.word}`); }
  }
  // edit mode: a lone colour on an existing pattern goes to the pattern when the prompt names it
  // other attributes
  let densWord=false;
  toks.forEach((t,i)=>{
    const next=toks[i+1], neg=negAt(i);
    if(SHAPES[t] && !neg && !(next && PATTERNS[next] && PATTERNS[next]!=='solid' && t!=='geometric' && !SHAPES[next]) && !got.shape){ d.shape=SHAPES[t]; got.shape=t; }
    if(PATTERNS[t] && !THEME_ONLY.has(t)){
      if(neg){ d.pattern='solid'; got.pattern='none'; }
      else if(!got.pattern || got.pattern===got.theme){ d.pattern=PATTERNS[t]; got.pattern=t; if(t==='perforated'){ d.cutouts=true; got.cut=true; } }
    }
    if(FINISHES[t] && (!got.finish || next==='finish' || got.finish===got.theme) && !neg){ d.finish=FINISHES[t]; got.finish=t; }
    if(FINISHES[t] && neg && d.finish===FINISHES[t]) d.finish='satin';
    if(COVERS[t] && !got.coverage && !neg){ d.coverage=COVERS[t]; got.coverage=t; }
    if(t==='cover' && neg){ d.coverage='none'; got.coverage='none'; }
    if((t==='pattern'||t==='patterns'||t==='print') && neg){ d.pattern='solid'; got.pattern='none'; }
    if(CUT.has(t)){ d.cutouts=!neg; got.cut=true; }
    if(['text','initials','name','letters','engraving','monogram','writing'].includes(t) && neg){ d.text=''; got.text=true; }
    if(['dense','fine','tight','small','tiny','many','finer','denser','smaller'].includes(t) && i+1<toks.length+1){ d.density = ['finer','denser','smaller'].includes(t)&&edit ? Math.min(3,d.density+1) : 3; densWord=true; }
    if(['large','big','bold','coarse','sparse','bigger','larger','fewer','chunkier'].includes(t) && (got.pattern || edit || (next && PATTERNS[next] && PATTERNS[next]!=='solid')) && !SHAPES[next]){ d.density = ['bigger','larger','fewer','chunkier'].includes(t)&&edit ? Math.max(1,d.density-1) : 1; densWord=true; }
    if(t==='medium') d.density=2;
    if(['shinier','glossier'].includes(t)) d.finish = d.finish==='matte'?'satin':'gloss';
    if(t==='matter' || (t==='shiny' && neg) || (t==='glossy' && neg)) d.finish = d.finish==='gloss'?'satin':'matte';
    if(['random','shuffle','another','different','variation','remix'].includes(t)) d.seed=Math.floor(Math.random()*9999);
    if(['darker','lighter','brighter'].includes(t)){ const tgt = toks.slice(i+1,i+4).map(roleOf).find(Boolean) || 'base'; d[tgt]=mix(d[tgt], t==='darker'?'#000000':'#ffffff', .3); changes.push(`${t} ${tgt==='accent'?'pattern':tgt==='base'?'body':tgt}`); }
  });
  // picture placement
  let picOn=null;
  const pm = s0.match(/(?:picture|photo|image|logo|pic|drawing|sticker|graphic|it)\s+(?:on|onto|to|at|over)\s+(?:the\s+)?(socket|cup|cover|front|shin|calf|back|rear|allround|both|everywhere|shell|leg)/);
  if(pm) picOn = {socket:'socket',cup:'socket',cover:'cover',front:'cover',shin:'cover',shell:'cover',leg:'cover',calf:'coverback',back:'coverback',rear:'coverback',allround:'wrap',everywhere:'wrap',both:'both'}[pm[1]];
  if(!picOn && /(?:picture|photo|image|logo|pic)/.test(s0)){ if(/\bsocket\b/.test(s0) && /\b(cover|leg|shell)\b/.test(s0)) picOn='both'; else if(/\bsocket\b/.test(s0)) picOn='socket'; else if(/allround|everywhere|repeat|tiled|pattern of/.test(s0)) picOn='wrap'; }
  // sensible implications
  if(d.coverage==='frame') d.cutouts=false;
  const used=got.colors;
  if(!used.base && (got.finish || got.theme)){
    if(d.finish==='wood' && got.finish) d.base = COLORS[got.finish] || COLORS.wood;
    else if(d.finish==='carbon') d.base='#1d2024';
    else if(['chrome','metal','brushed','mirror'].includes(got.finish)) d.base=COLORS.silver;
  }
  if(/skin/.test(used.base||'') && !got.finish) d.finish='matte';
  if(/skin/.test(used.base||'') && !got.shape) d.shape='natural';
  if(/skin/.test(used.base||'') && !got.pattern && !edit) d.pattern='solid';
  if(used.accent && !used.base && !edit && d.cutouts && ['lattice','hex','voronoi','waves'].includes(d.pattern)) d.base=d.accent;
  if(d.pattern==='camo' && used.accent && !used.base && !got.theme) d.base=mix(d.accent,'#2b2a1e',.6);
  if(used.base && !used.accent && d.pattern!=='solid' && (!edit || lum(d.base)===lum(d.accent) || Math.abs(lum(d.base)-lum(d.accent))<.12) && !got.theme) d.accent = lum(d.base)>.55 ? mix(d.base,'#000000',.55) : mix(d.base,'#ffffff',.55);
  if(!edit && !used.accent && !got.theme && d.pattern!=='solid' && !used.base) d.accent = lum(d.base)>.55 ? mix(d.base,'#000000',.55) : mix(d.base,'#ffffff',.55);
  // unknown words, with suggestions
  const unknown=[];
  toks.forEach((t,i)=>{
    const ok = isColorIdx(i)||known(t)||STOP.has(t)||NEG.has(t)||EDIT.has(t)||t===','||t==='.'||/^\d+$/.test(t)||t.length<3||['dense','fine','tight','tiny','many','finer','denser','smaller','large','coarse','sparse','fewer','chunkier','medium','shinier','glossier','matter','darker','lighter','brighter','remix','allround','reset','pastel','vivid','soft'].includes(t);
    if(!ok && !unknown.includes(t)) unknown.push(t);
  });
  return { design:d, got, unknown, edit, picOn, changes };
}

/* ---------- design text ---------- */
const cName = h => NAME_OF[h] || `<i class="sw" style="background:${h}"></i>${h}`;
function understood(d, got, unknown, r){
  const bits = [LABEL.shape[d.shape], LABEL.coverage[d.coverage]];
  if(d.coverage!=='none'){
    bits.push(`${cName(d.base)} body`);
    if(d.pattern!=='solid') bits.push(`${cName(d.accent)} ${LABEL.pattern[d.pattern].toLowerCase()}${d.cutouts?' (cut-outs)':''}`);
    else if(d.cutouts) bits.push('cut-outs');
    bits.push(`${LABEL.finish[d.finish].toLowerCase()} finish`);
    if(d.text) bits.push(`text “${esc(d.text)}”`);
  }
  if(got && got.colors && got.colors.adapter) bits.push(`${cName(d.adapter)} adapters`);
  if(got && got.colors && got.colors.socket) bits.push(`${cName(d.socket)} socket`);
  let h = `<b>${r&&r.edit?'Changed:':'What I understood:'}</b> ${r&&r.edit&&r.changes&&r.changes.length?esc(r.changes.join(', '))+' → ':''}${bits.join(' · ')}`;
  if(got && got.theme) h += `<span class="miss">Theme: ${esc(got.theme)}</span>`;
  if(r && r.picOn) h += `<span class="miss">Picture: ${esc(PICLBL[r.picOn])}${pic.img?'':' (upload one under Manual controls)'}</span>`;
  if(unknown && unknown.length) h += `<span class="miss">Not used: ${unknown.slice(0,6).map(esc).join(', ')}</span>`;
  return h;
}
const PICLBL={cover:'cover, front',coverback:'cover, calf side',wrap:'cover, all round',socket:'socket',both:'cover + socket'};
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
let renderer, scene, camera, controls, cover, adapterMats=[], inited=false, sockMat=null, sockBot=null;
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
  sockBot=sock; mk(new THREE.SphereGeometry(46,32,12,0,Math.PI*2,Math.PI/2,Math.PI/2),sock,412); // socket bottom
  const foot=new THREE.Mesh(new RoundedBoxGeometry(92,52,250,4,18),new THREE.MeshStandardMaterial({color:0x5d656d, roughness:.75})); foot.position.set(0,28,55); scene.add(foot);
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(220,48),new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:.25})); shadow.rotation.x=-Math.PI/2; shadow.position.y=1; scene.add(shadow);
  resize(); build();
}
function resize(){ if(!renderer) return; const w=stage.clientWidth, h=stage.clientHeight; if(!w||!h) return; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); render(); }
function render(){ if(renderer) renderer.render(scene,camera); }

/* ---------- state + UI ---------- */
let design={...DEFAULTS}, started=false;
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
  sockBot.color.set(design.socket); sockMat.map?.dispose(); sockMat.map=null;
  { const c=document.createElement('canvas'); c.width=1024; c.height=512; const g=c.getContext('2d'); g.fillStyle=design.socket; g.fillRect(0,0,1024,512);
    if(picOnSocket()) drawPic(g, null, 512, 1024, 512, 2*Math.PI*60, 190, null);
    const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; sockMat.map=t; sockMat.needsUpdate=true; }
  render();
}
function schedule(){ if(pending) return; pending=true; requestAnimationFrame(()=>{ pending=false; build(); $('dzEst').textContent=estimate(design); }); }

const CTL=[
  ['shape','Shape','sel',LABEL.shape],['coverage','Coverage','sel',LABEL.coverage],
  ['pattern','Pattern','sel',LABEL.pattern],['finish','Finish','sel',LABEL.finish],
  ['base','Body colour','col'],['accent','Pattern colour','col'],
  ['adapter','Adapter colour','col'],['socket','Socket colour','col'],['text','Text / initials','txt'],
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
  for(const k of ['base','accent','adapter','socket']) if(typeof o[k]==='string' && okHex(o[k])) d[k]=normHex(o[k]);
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
    const r=parsePrompt(raw, started?design:null); started=true; design=r.design;
    if(r.picOn){ $('dzImgOn').value=r.picOn; pic.on=r.picOn; }
    $('dzUnd').innerHTML=understood(design,r.got,r.unknown,r);
  }
  syncControls(); schedule();
}

const EXAMPLES=[
  'slim matte black calf with orange geometric lattice and a gloss finish',
  'natural skin-tone cover, matching the other leg',
  'ocean theme with my logo on the socket',
  'sporty white front shell, red racing stripes, gold adapters',
  'carbon fibre half shell with initials "NK"',
  'futuristic open frame, cyan details',
  'navy cover with light blue honeycomb cut-outs, black socket',
  'make the pattern finer and the adapters silver'
];
function setupUI(){
  buildControls();
  $('dzChips').innerHTML=EXAMPLES.map(e=>`<button type="button">${esc(e)}</button>`).join('');
  $('dzChips').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{ $('dzPrompt').value=EXAMPLES[i]; generate(); });
  $('dzGo').onclick=generate;
  $('dzNew').onclick=()=>{ started=false; design={...DEFAULTS}; $('dzPrompt').value=''; $('dzPrompt').focus(); syncControls(); schedule(); $('dzUnd').innerHTML='<b>Started over.</b> Describe a new cover.'; };
  document.querySelectorAll('.dzTabs [data-dzt]').forEach(b=>b.onclick=()=>{ document.querySelectorAll('.dzTabs [data-dzt]').forEach(x=>{ const on=x===b; x.setAttribute('aria-selected',on); $(x.dataset.dzt).hidden=!on; }); });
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
