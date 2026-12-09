"""Generate one subpage per coupling concept: concepts/<id>.html.
Run from the repo root: python3 tools/build_concepts.py
Photos are hotlinked from Wikimedia Commons with credits (concepts/photos.json)."""
import json, html, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PH = json.load(open(os.path.join(ROOT, 'concepts', 'photos.json')))
ENV = [['fx', -15, 15], ['ab', -10, 10], ['ap', -15, 15], ['ml', -10, 10], ['rot', -20, 20]]
ROT3 = [['fx', -15, 15], ['ab', -10, 10], ['rot', -20, 20]]

C = [
 dict(id='A', slug='a-pyramid-slide', fam='Serial joints', title='Pyramid + sliding adapter', tag='Today\'s standard: tilt at the pyramid with four set screws, shift with a slide in 2 mm steps.',
  sliders=ENV, lock=['Tighten set screws', 'Loosen set screws'], start={'fx': 5},
  how=['The socket carries a male pyramid; a receiver with four set screws holds it.', 'Tilting means loosening one screw and tightening the opposite one, in small steps.', 'A sliding adapter between two receivers shifts the foot under the socket.', 'Because the tilt happens at the pyramid, every angle change also moves the foot relative to the socket\'s load line, so a second adapter has to compensate.'],
  spec=[('Degrees of freedom', '2 tilts, 2 shifts, rotation (in separate parts)'), ('Typical range', 'about ±15° tilt, slide about ±10–20 mm'), ('Lock', '4 set screws per pyramid + slide clamp'), ('Pivot', 'Pyramid centre'), ('Read-out', 'None, positions are not recorded')],
  pros=['Industry standard, cheap, light, proven to ISO 10328', 'Every prosthetist knows it'], cons=['Angle and translation are coupled', 'Stepwise and screw-by-screw, start always at catalogue position', 'Final alignment is not measured or stored'],
  build='Buy one pyramid adapter, one receiver and one sliding adapter as the baseline for comparison measurements.',
  val='Photograph start position and final position; count iterations and time needed to reach the target zone.',
  photos=[('navyfeet', 'Carbon prosthetic feet with titanium pyramid adapters on top (US Navy prosthetics lab)'), ('footpyr', 'Prosthetic foot with its pyramid adapter'), ('footuse', 'Pylon and adapter in use')]),
 dict(id='B', slug='b-ball-lock-slide', fam='Serial joints', title='Ball-lock + X–Y cross-slide', tag='A ball joint gives three free rotations, one collar locks them; two scaled slides give the shifts.', rec=True,
  sliders=ENV, lock=['Lock collar', 'Release collar'], start={'fx': 5},
  how=['A hardened ball on the socket sits in a split cup on the slide carriage.', 'With the collar open, the prosthetist tilts and rotates the socket freely while the patient stands.', 'One lever closes the collar (taper or wedge clamp) and locks all three rotations at once.', 'Two cross-slides with mm scales set A–P and M–L offset independently of the angles.'],
  spec=[('Degrees of freedom', '3 rotations + 2 translations'), ('Proposed envelope', '±15° sagittal, ±10° coronal, ±20° rotation, ±15/±10 mm'), ('Lock', 'One collar + 2 slide screws'), ('Pivot', 'Ball centre (~25 mm below socket)'), ('Build height', '~45 mm')],
  pros=['Continuous, free positioning in one step', 'One action locks the angles', 'Same principle as a camera ball head: proven, compact'], cons=['Friction lock must hold ISO 10328 loads (test needed)', 'Pivot is at the ball, so tilt still shifts the load line slightly', 'Higher build than a pyramid'],
  build='For the lab demo: a heavy-duty camera ball head plus a macro focusing rail pair (X–Y) on an Ø30 pylon clamp, 3D-printed socket adapter plate.',
  val='Static photo before and after locking: the socket angle must not change by more than 0.5° under body weight. Then the walking video check.',
  photos=[('ballhead', 'Camera ball head: three rotations, one locking knob'), ('ballhead2', 'Compact ball head with clamp lever'), ('rail', 'Focusing rail: a scaled linear slide with clamp knob')]),
 dict(id='F', slug='f-goniometer-cradle', fam='Serial joints', title='Goniometer cradle + X–Y + turntable', tag='Two arc rails centred on the socket\'s MPT point: tilting moves nothing else.',
  sliders=ENV, lock=['Clamp all axes', 'Release axes'],
  how=['Two stacked arc rails (coronal, then sagittal) have their common centre at the socket\'s MPT reference point.', 'Moving a carriage along an arc tilts the socket about that remote centre, so the load line does not move.', 'A turntable sets rotation and two slides set the offsets.', 'Every axis has its own scale and clamp: fully decoupled, readable alignment.'],
  spec=[('Degrees of freedom', '2 tilts, 2 shifts, rotation'), ('Pivot', 'Remote centre at the MPT point'), ('Lock', 'One clamp per axis'), ('Build height', 'High (arc rails)'), ('Read-out', 'Scales on every axis')],
  pros=['Perfectly decoupled: each knob does one thing', 'Ideal teaching and research tool'], cons=['Bulky and heavy, not for daily wear', 'Five clamps to set'],
  build='Clinic jig only. Could be built from two goniometer stages (optics catalogue) with a long radius.',
  val='Tilt by 5° in the jig and check in the side photo that the load-line position on the foot stays constant.',
  photos=[('stage', 'Precision positioning stage with scale and drive: the building block of goniometer cradles')]),
 dict(id='G', slug='g-serrated-faces', fam='Serial joints', title='Serrated (Hirth) faces', tag='Form-fit teeth give indexed steps: very stiff, and the tooth count is the record.',
  sliders=ROT3, lock=['Tighten bolt', 'Loosen bolt'],
  how=['A Hirth ring pair sets rotation in fixed steps (36 teeth shown; a fine ring has 360).', 'Two serrated rockers stacked at 90° set sagittal and coronal tilt in 1° steps.', 'One central bolt clamps the stack; the teeth carry the load by form fit, not friction.'],
  spec=[('Degrees of freedom', '2 tilts + rotation, indexed'), ('Step size', '1° tilt, 1–10° rotation'), ('Lock', 'Form fit, one bolt'), ('Pivot', 'Rocker centres'), ('Read-out', 'Count teeth: perfectly repeatable')],
  pros=['Very stiff, cannot slip', 'Positions are repeatable and documentable'], cons=['Discrete steps, no shift', 'Rocker pivot again couples angle and load line'],
  build='Hirth rings exist as machine-tool indexing rings; rockers can be milled or printed for the demo.',
  val='Re-assemble at the same tooth count and verify the same photo measurement (repeatability).',
  photos=[('hirthring', 'Hirth indexing rings: serrated faces locate by form fit'), ('hirthcrank', 'Hirth joint on a bicycle crank: high torque in a small diameter')]),
 dict(id='C', slug='c-manual-hexapod', fam='6-DOF parallel mechanisms', title='Manual hexapod (Stewart / Taylor-frame style)', tag='Six lockable struts with mm scales; software sets the pivot anywhere, e.g. at the MPT point.', rec=True, pivot='mpt', stroke=12,
  sliders=ENV + [['h', -10, 10]], lock=['Lock struts', 'Unlock struts'], start={'fx': 5},
  how=['Six struts with ball ends connect a base ring on the pylon to a top ring under the socket.', 'Like the Taylor Spatial Frame in bone correction, software converts a planned correction about a chosen virtual pivot into six strut lengths.', 'The prosthetist turns each turnbuckle to the printed length, then locks it.', 'With the pivot at the MPT point, a tilt leaves the load line where it was.'],
  spec=[('Degrees of freedom', '6 (incl. height)'), ('Pivot', 'Any, chosen in software'), ('Lock', '6 turnbuckle lock nuts'), ('Stroke', '±12 mm per strut (sketch)'), ('Read-out', 'Strut lengths = the alignment record')],
  pros=['Full 6-DOF, decoupled by software', 'Alignment planned from the photo measurement', 'Strut lengths are a complete, transferable record'], cons=['Six struts to set; all change together', 'A remote pivot needs more stroke', 'Heavier and taller than a pyramid'],
  build='3D-printed rings with six M8 turnbuckles and rod-end bearings; strut lengths from the page\'s hexapod panel.',
  val='Set a planned 5° correction from the strut table and confirm it in the side photo within ±1°.',
  photos=[('hexapod', 'Hexapod positioner (Stewart platform)'), ('tsf', 'Taylor Spatial Frame: a medical hexapod with six adjustable struts'), ('turnbuckle', 'Turnbuckle: length adjustment and locking in one part'), ('ilizarov', 'Ilizarov ring fixator, the predecessor of hexapod frames')]),
 dict(id='H', slug='h-tripod-3rps', fam='6-DOF parallel mechanisms', title='Tripod (3-RPS) + X–Y slide', tag='Three struts give two tilts and height; a slide below adds the shifts.', pivot='coupling', stroke=12,
  sliders=[['fx', -15, 15], ['ab', -10, 10], ['h', -10, 10], ['ap', -15, 15], ['ml', -10, 10]], lock=['Lock struts', 'Unlock struts'],
  how=['Three struts at 120° carry the top ring; changing their lengths tilts it and changes height.', 'A cross-slide underneath sets A–P and M–L offset.', 'Only three lengths to set and record.'],
  spec=[('Degrees of freedom', '2 tilts + height, + 2 shifts'), ('Lock', '3 strut locks + slide screws'), ('Pivot', 'Virtual, limited'), ('Read-out', '3 lengths + 2 scales')],
  pros=['Simpler and cheaper than a hexapod', 'Less to set'], cons=['No rotation adjustment', 'Less stiff sideways (needs the joint constraints of 3-RPS)'],
  build='Same parts as the hexapod with three struts; reuse the X–Y rail from concept B.',
  val='As for the hexapod, with three lengths in the record.',
  photos=[('par4', 'Parallel robot prototype: the same family of lightweight multi-strut mechanisms')]),
 dict(id='I', slug='i-motorised-hexapod', fam='6-DOF parallel mechanisms', title='Motorised hexapod alignment robot', tag='Clinic-only: the alignment changes while the patient walks, guided by a load cell.', pivot='mpt', stroke=12, auto=True,
  sliders=ENV + [['h', -10, 10]], lock=['Brakes on', 'Brakes off'], start={'fx': 5},
  how=['Each strut is driven by a small motor; a load cell under the socket measures socket reaction moments.', 'While the patient walks on a treadmill, the controller searches the alignment that minimises moments or asymmetry.', 'The final pose is read out as strut lengths and copied to a passive coupling (B, M).'],
  spec=[('Degrees of freedom', '6'), ('Pivot', 'Any'), ('Lock', 'Motor brakes'), ('Sensing', 'Load cell + IMU'), ('Use', 'Clinic / research, not worn home')],
  pros=['Objective dynamic alignment, no trial and error', 'Records the whole search'], cons=['Heavy, needs power and safety concept', 'Regulatory effort (active device)'],
  build='Research project; for the demo, use the "Walk cycle" button to show the concept.',
  val='Compare moments at the start and optimised alignment from the load-cell log.',
  photos=[('microhex', 'Motorised micro hexapod (size shown next to a mug)'), ('stage', 'Motor-driven positioning stage')]),
 dict(id='J', slug='j-hydraulic-hexapod', fam='6-DOF parallel mechanisms', title='Hydraulic-lock hexapod', tag='Six linked cylinders float freely; closing one valve locks all of them.', pivot='coupling', stroke=12,
  sliders=ENV + [['h', -10, 10]], lock=['Close valve', 'Open valve'], lockFreezes=True, start={'fx': 5},
  how=['Six passive hydraulic cylinders replace the turnbuckles, all connected to one manifold.', 'With the valve open, the socket floats and the prosthetist places it freely by hand.', 'Closing the valve traps the oil: all six struts lock in one action.'],
  spec=[('Degrees of freedom', '6'), ('Lock', 'One valve'), ('Pivot', 'Free hand placement'), ('Read-out', 'Optional position sensors per cylinder')],
  pros=['Truly free placement, one-action lock'], cons=['Leaks and compliance under load', 'Weight; needs pressure sensors to record'],
  build='Small passive gas or hydraulic dampers with a lock valve (as in adjustable furniture) for a proof of concept.',
  val='Lock, load with body weight, check angle drift in photos over 10 minutes.',
  photos=[('hydcyl', 'Hydraulic cylinder cut model: piston, rod and seals')]),
 dict(id='D', slug='d-set-and-cure', fam='Lock-anywhere couplings', title='Set-and-cure coupling', tag='Align in a jig, then let resin fix the geometry for good.',
  sliders=ENV, lock=['Cure resin', 'Undo (new block)'], lockFreezes=True, start={'fx': 5},
  how=['Socket and pylon are held in an alignment jig in the found pose.', 'A mould around the gap is filled with fibre-reinforced resin.', 'After curing, the block is the connection: no adjuster left on the leg.'],
  spec=[('Degrees of freedom', 'Any, set in the jig'), ('Lock', 'Curing'), ('Re-adjust', 'No (cut and recast)')],
  pros=['Lightest and slimmest result', 'No parts can slip later'], cons=['Not adjustable', 'Needs a jig and curing time'],
  build='Hexapod or concept B as the jig, then cast; standard O&P lamination resin.',
  val='Photo of the jig pose vs. the cured leg: difference under 1°.',
  photos=[]),
 dict(id='K', slug='k-phase-change-lock', fam='Lock-anywhere couplings', title='Phase-change lock (low-melting alloy)', tag='Heat to 62 °C, align freely, cool: the alloy solidifies around the ball.',
  sliders=ROT3, lock=['Cool (lock)', 'Heat (unlock)'], lockFreezes=True,
  how=['A ball on the socket sits in a sleeve of low-melting alloy (e.g. cadmium-free Field\'s metal, 62 °C).', 'A heating coil melts the alloy; the joint is free.', 'Switching off the heater lets it solidify within minutes: the joint is locked and re-heatable.'],
  spec=[('Degrees of freedom', '3 rotations'), ('Lock', 'Solidification'), ('Unlock', 'Re-heat'), ('Melting point', '47–62 °C depending on alloy')],
  pros=['Free placement, rigid lock, re-adjustable', 'No clamping force needed'], cons=['Slow (minutes), needs heater', 'Creep and strength of solid alloy under cyclic load unknown', 'Wood\'s metal contains cadmium: use Field\'s metal'],
  build='Ball in a printed cup filled with Field\'s metal, heated with a heat gun for the demo.',
  val='Lock, load, photograph: no drift; then re-heat and re-align once.',
  photos=[('woods', 'Low-melting alloy (Wood\'s metal) in a lab beaker'), ('woods2', 'Low-melting alloy sample')]),
 dict(id='L', slug='l-jamming-lock', fam='Lock-anywhere couplings', title='Jamming lock (vacuum granules)', tag='A bag of granules around the ball: vacuum on and it turns rigid instantly.',
  sliders=ROT3, lock=['Vacuum on (lock)', 'Vacuum off'], lockFreezes=True,
  how=['The ball sits in a membrane bag filled with granules.', 'Without vacuum the granules flow and the joint moves freely.', 'A vacuum jams the granules into a solid: the joint locks instantly and reversibly.'],
  spec=[('Degrees of freedom', '3 rotations'), ('Lock', 'Vacuum'), ('Speed', 'Instant'), ('Stiffness', 'Lower than metal locks')],
  pros=['Instant, reversible, no tools'], cons=['Stiffness likely too low for walking', 'Needs a pump or sealed vacuum'],
  build='Coffee-ground balloon around a ball with a hand vacuum pump (known soft-robotics gripper principle).',
  val='Static photo under body weight with vacuum on: measure drift.',
  photos=[('jamming', 'Granular jamming: particles lock into a solid when confined')]),
 dict(id='M', slug='m-printed-adapter', fam='Digital and sensing', title='Patient-specific printed adapter', tag='The found alignment becomes one printed titanium part with the exact angles.',
  sliders=ENV, lock=['Freeze geometry', 'Edit geometry'], lockFreezes=True, start={'fx': 5},
  how=['The alignment is found on an adjustable unit (B or C) and measured.', 'Software lofts a part from the pylon tube to the socket plate with exactly that pose.', 'The part is printed in titanium (or carbon-filled nylon for trials) and replaces the adjusters.'],
  spec=[('Degrees of freedom', 'Fixed'), ('Material', 'Ti-6Al-4V (SLM) or CF-PA'), ('Record', 'The geometry file')],
  pros=['Lightest, slimmest, nothing to loosen', 'Exact copy can be re-printed'], cons=['Not adjustable after printing', 'Needs certified printing for definitive use'],
  build='Export the lofted part (this viewer\'s geometry) and print in PLA/CF-PA for the demo.',
  val='Photo of the adjustable unit vs. the printed part: same angles within ±1°.',
  photos=[('tiprint', '3D-printed titanium parts (CSIRO)')]),
 dict(id='E', slug='e-sensors', fam='Digital and sensing', title='Sensors on B or C', tag='Encoders and an IMU read the alignment while it is set, and log it.',
  sliders=ENV, lock=['Lock collar', 'Release collar'], start={'fx': 5}, readout=True,
  how=['Encoder rings at the ball and slides measure each axis.', 'A 9-DoF IMU on the socket measures its angle against gravity during standing and walking.', 'Values are logged and compared to the photo and video measurements.'],
  spec=[('Base', 'Concept B or C'), ('Sensors', 'Encoders, 9-DoF IMU, optional load cell'), ('Output', 'Live read-out + log')],
  pros=['Turns alignment into data', 'Closes the loop with the validation tool'], cons=['Electronics on the leg', 'Calibration needed'],
  build='Off-the-shelf 9-DoF IMU board and a microcontroller with Bluetooth, taped to the socket for the demo.',
  val='IMU socket angle vs. photo socket angle during standing: difference under 1°.',
  photos=[('imu', '9-DoF IMU board'), ('encoder', 'Rotary encoder')]),
]
ORDER = [c['id'] for c in C]

LIC = {'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/', 'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/', 'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
       'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/', 'CC BY 2.5': 'https://creativecommons.org/licenses/by/2.5/', 'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/', 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/'}
e = html.escape

def page(c, i):
    prev, nxt = C[i - 1], C[(i + 1) % len(C)]
    cfg = {'id': c['id'], 'sliders': c['sliders'], 'lock': c['lock'], 'start': c.get('start', {}), 'pivot': c.get('pivot', 'coupling'), 'stroke': c.get('stroke', 12), 'lockFreezes': c.get('lockFreezes', False)}
    extra = ''
    if c.get('pivot'):
        extra += f'<label class="pv">Virtual pivot <select id="pivot"><option value="mpt"{" selected" if c["pivot"] == "mpt" else ""}>Socket MPT point</option><option value="coupling"{" selected" if c["pivot"] == "coupling" else ""}>Coupling centre</option></select></label>'
    if c.get('auto'):
        extra += '<button id="auto">Walk cycle</button>'
    photos = ''.join(f'<figure><a href="{e(PH[k]["page"])}"><img src="{e(PH[k]["thumb"])}" alt="{e(cap)}" loading="lazy"></a><figcaption>{e(cap)}<span>Photo: {e(PH[k]["artist"])}, {e(PH[k]["lic"])}, Wikimedia Commons</span></figcaption></figure>' for k, cap in c['photos'])
    if not photos:
        photos = '<p class="note">No freely licensed photo found; the 3D model shows the part.</p>'
    credits = ''.join(f'<li><a href="{e(PH[k]["page"])}">{e(PH[k]["file"])}</a> by {e(PH[k]["artist"])}, ' + (f'<a href="{LIC[PH[k]["lic"]]}">{e(PH[k]["lic"])}</a>' if PH[k]['lic'] in LIC else e(PH[k]['lic'])) + '</li>' for k, _ in c['photos'])
    spec = ''.join(f'<tr><th>{e(a)}</th><td>{e(b)}</td></tr>' for a, b in c['spec'])
    li = lambda xs: ''.join(f'<li>{e(x)}</li>' for x in xs)
    nav = ''.join(f'<a href="{x["slug"]}.html"{" aria-current=page" if x is c else ""}>{x["id"]}</a>' for x in C)
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(c["id"])} · {e(c["title"])}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="concept.css">
<script type="importmap">{{"imports":{{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}}}</script>
</head><body>
<header class="band top"><div class="in">
<nav class="crumbs"><a href="../index.html#concepts">← All concepts</a><span class="ids">{nav}</span></nav>
<p class="fam">{e(c["fam"])}{" · recommended" if c.get("rec") else ""}</p>
<h1>{e(c["id"])} · {e(c["title"])}</h1>
<p class="lede">{e(c["tag"])}</p>
</div></header>
<section class="band"><div class="in hero">
<div class="viewwrap"><div id="view" aria-label="3D model of {e(c["title"])}"></div><p class="hint">Drag to orbit, scroll to zoom. Hover a part name to highlight it.</p><p id="status" class="status"></p><p id="struts" class="struts"></p></div>
<div class="side">
<div id="ctl"></div>
<div class="btns"><button id="lock" class="pri"></button><button id="reset">Reset</button>{extra}</div>
<h3>Parts</h3><ul id="parts" class="parts"></ul>
</div>
</div></section>
<section class="band alt"><div class="in">
<h2>Real parts</h2>
<div class="photos">{photos}</div>
</div></section>
<section class="band"><div class="in cols">
<div><h2>How it works</h2><ol>{li(c["how"])}</ol></div>
<div><h2>Key data</h2><table>{spec}</table></div>
</div></section>
<section class="band alt"><div class="in cols3">
<div><h3>Strengths</h3><ul>{li(c["pros"])}</ul></div>
<div><h3>Weaknesses</h3><ul>{li(c["cons"])}</ul></div>
<div><h3>Build for the demo</h3><p>{e(c["build"])}</p><h3>Validate with photos / video</h3><p>{e(c["val"])}</p></div>
</div></section>
<footer class="band"><div class="in foot">
<a href="{prev["slug"]}.html">← {e(prev["id"])} · {e(prev["title"])}</a><a href="{nxt["slug"]}.html">{e(nxt["id"])} · {e(nxt["title"])} →</a>
</div><div class="in"><p class="note">3D model is a schematic built from primitives, not a design. Proportions approximate.</p>{"<h3>Image credits</h3><ul class=credits>" + credits + "</ul>" if credits else ""}</div></footer>
<script>window.CONCEPT={json.dumps(cfg)};</script>
<script type="module" src="viewer.js"></script>
</body></html>'''

for i, c in enumerate(C):
    open(os.path.join(ROOT, 'concepts', c['slug'] + '.html'), 'w').write(page(c, i))
json.dump({c['id']: c['slug'] for c in C}, open(os.path.join(ROOT, 'concepts', 'index.json'), 'w'))
print('wrote', len(C), 'pages')
