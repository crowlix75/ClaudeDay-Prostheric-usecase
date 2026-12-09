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

import math
def _rot(fx, ab, rz):
    a, b, c = math.radians(-fx), math.radians(ab), math.radians(rz)
    Rz = [[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]]
    Rx = [[1, 0, 0], [0, math.cos(b), -math.sin(b)], [0, math.sin(b), math.cos(b)]]
    Ry = [[math.cos(c), 0, math.sin(c)], [0, 1, 0], [-math.sin(c), 0, math.cos(c)]]
    mm = lambda A, B: [[sum(A[i][k] * B[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
    return mm(Ry, mm(Rx, Rz))
def struts(pose, tripod=False, pivot='mpt'):
    """Strut lengths (mm) for the viewer's hexapod/tripod geometry. pose: fx, ab, ap, ml, h, rot."""
    y0 = 334 if tripod else 300
    yb, yt = y0 + 12, y0 + 70
    ys = yt + 14
    pv = [0, ys + 130, 0] if pivot == 'mpt' else [0, (yb + yt) / 2, 0]
    ang = [0, 120, 240] if tripod else [15, 105, 135, 225, 255, 345]
    angT = [0, 120, 240] if tripod else [45, 75, 165, 195, 285, 315]
    R = _rot(pose.get('fx', 0), pose.get('ab', 0), 0 if tripod else pose.get('rot', 0))
    t = [0 if tripod else pose.get('ap', 0), pose.get('h', 0), 0 if tripod else pose.get('ml', 0)]
    out = []
    for a, b in zip(ang, angT):
        B = [50 * math.cos(math.radians(a)), yb, 50 * math.sin(math.radians(a))]
        T = [38 * math.cos(math.radians(b)) - pv[0], yt - pv[1], 38 * math.sin(math.radians(b)) - pv[2]]
        W = [sum(R[i][k] * T[k] for k in range(3)) + pv[i] + t[i] for i in range(3)]
        out.append(math.dist(W, B))
    return out
def strut_change(p_from, p_to, **kw):
    a, b = struts(p_from, **kw), struts(p_to, **kw)
    return ', '.join(f'S{i + 1} {d:+.1f} mm' for i, d in enumerate(y - x for x, y in zip(a, b)))

GAIT = {
 'A': dict(corr={'fx': -2, 'ap': 8}, tool='set screws + sliding adapter', short='foot too posterior', bad={'llx': -32, 'kO': 10, 'hOff': -0.07},
   signs=['Load line passes behind the knee at midstance: flexion moment, the knee feels like it gives way', 'Knee flexion 10° above the aligned curve in early stance', 'Early heel-off ("drop-off" at the end of stance)'],
   fix=['Sliding adapter: move the foot anterior by about 8 mm (4 steps of 2 mm).', 'Socket pyramid: reduce socket flexion by about 2°: loosen the set screw on one side, tighten the opposite one, half a turn at a time.', 'Retighten all screws to the specified torque, walk 10 m, film again and compare with the aligned curve.']),
 'B': dict(corr={'fx': 3, 'ap': -6}, tool='collar + A–P slide', short='foot too anterior', bad={'llx': 34, 'kO': -7, 'hOff': 0.06},
   signs=['Load line well in front of the knee: strong extension moment, knee hyperextends at midstance', 'Delayed heel-off: patient reports "walking uphill"', 'Shorter step on the sound side'],
   fix=['Release the collar and add about 3° socket flexion while the patient stands.', 'A–P slide: move the foot posterior by about 6 mm (read on the scale).', 'Lock the collar; compare a static photo before and after locking (change must be under 0.5°), then film again.']),
 'F': dict(corr={'ml': 6}, tool='M–L slide', short='foot too inset (lateral thrust)', bad={'lt': 14, 'llx': 5},
   signs=['Front view: socket and knee move laterally over the foot during stance (lateral thrust)', 'Varus moment at the knee: pressure at the proximal-medial and distal-lateral residual limb', 'Sagittal plane looks normal: the error only shows from the front'],
   fix=['M–L slide: move the foot lateral (outset) by about 6 mm; the coronal arc stays at 0°.', 'Because the arcs pivot at the MPT point, the sagittal alignment is not disturbed.', 'Film from the front again: lateral thrust should be under 5 mm.']),
 'G': dict(corr={'rot': -12}, tool='Hirth ring, 12 teeth', short='excessive toe-out', bad={'rot': 12, 'llx': 8},
   signs=['Front view: prosthetic foot turned out about 19° vs about 7° on the sound side', 'Foot rolls over the medial edge; terminal stance feels unstable', 'Whip-like rotation of the heel at toe-off'],
   fix=['Loosen the central bolt, turn the Hirth ring internally by about 12° (on a 360-tooth ring: 12 teeth).', 'Count and note the teeth: the new position is documented exactly.', 'Retighten, film from the front: toe-out should match the sound side within 3°.']),
 'C': dict(corr={'fx': 3, 'ap': -8}, tool='six turnbuckle struts', short='foot too anterior', bad={'llx': 30, 'kO': -6, 'hOff': 0.05},
   signs=['Extension moment at midstance: knee hyperextends', 'Delayed heel-off', 'Load line about 30 mm further anterior than in the aligned clip'],
   fix=['Planned correction about the MPT pivot: +3° socket flexion and socket +8 mm anterior (foot relatively posterior).',
        'Strut changes from the start setting (5° flexion): ' + strut_change({'fx': 5}, {'fx': 8, 'ap': 8}) + '.',
        'Set each turnbuckle to its new length, lock, film again; because the pivot is at the MPT point, the flexion change itself does not move the load line.']),
 'H': dict(corr={'len': -15}, tool='three struts', short='prosthesis 15 mm too long', bad={'dl': 15, 'llx': 5},
   signs=['Front view: pelvis rises on the prosthetic side during its stance (pelvic obliquity)', 'Sound side vaults: goes up on the toes to clear the long leg', 'Prosthetic side circumducts in swing'],
   fix=['Lower the top ring by 15 mm. Strut changes: ' + strut_change({}, {'h': -15}, tripod=True, pivot='coupling') + '.',
        'Check with a level on the iliac crests while standing, then film from the front.', 'Pelvic obliquity should be under 2°.']),
 'I': dict(corr={'fx': 2, 'ap': -5}, tool='controller search', short='asymmetric steps', bad={'asym': 0.18, 'llx': -15, 'kO': 5},
   signs=['Prosthetic step 18% shorter than the sound step', 'Slight flexion moment and knee flexion in early stance', 'Load cell shows higher anterior socket moment than on the aligned clip'],
   fix=['Start the controller search on the treadmill: it changes flexion and A–P shift in small steps and watches step symmetry and socket moments.', 'Example (simulated): after about 40 steps it settles near +2° flexion and +5 mm anterior shift.', 'Brakes on, record strut lengths, transfer the pose to the take-home coupling (B or M).']),
 'J': dict(corr={'ml': -5, 'ab': -1}, tool='valve open, place, close', short='foot too outset (medial thrust)', bad={'lt': -12, 'llx': 6},
   signs=['Front view: socket moves medially during stance (medial thrust), wide walking base', 'Valgus moment at the knee', 'Sagittal view looks normal'],
   fix=['Open the valve, guide the socket about 5 mm lateral relative to the foot (foot inset) and add about 1° adduction.', 'Close the valve with the patient standing evenly on both legs.', 'Film from the front: thrust should be under 5 mm; check the angle has not drifted after 10 minutes.']),
 'D': dict(corr={'df': 3}, tool='jig, before curing', short='foot plantarflexed in the jig', bad={'llx': 26, 'kO': -5, 'hOff': 0.05},
   signs=['Trial walk before curing: knee hyperextends at midstance', 'Delayed heel-off and long stance on the prosthetic side', 'Would be permanent after curing'],
   fix=['Do not cure. In the jig, dorsiflex the foot by about 3° (or move the socket about 6 mm anterior).', 'Trial walk and film again; cure only when all values are in the target range.', 'After curing, take a side photo and compare with the jig photo (difference under 1°).']),
 'K': dict(corr={'ab': -2}, tool='heat, adjust, cool', short='socket too abducted (lateral thrust)', bad={'lt': 10, 'llx': 4},
   signs=['Front view: lateral thrust of about 10 mm at midstance', 'Varus moment; patient reports lateral distal pressure', 'Sagittal values are fine'],
   fix=['Heat the sleeve above 62 °C (heater on, about 3 minutes).', 'Adduct the socket by about 2° while the patient stands, then switch the heater off and keep still until the alloy is solid.', 'Static front photo, then walking film: thrust under 5 mm.']),
 'L': dict(corr={'lock': 1}, tool='replace jamming lock by rigid lock', short='lock too soft: alignment drifts', bad={'drift': 2.2, 'llx': -10},
   signs=['Socket angle drifts about 2° per step: knee flexion grows from step to step in the clip', 'Load line moves behind the knee as the socket tips forward', 'The aligned clip stays constant'],
   fix=['The jamming lock is not stiff enough for walking: do not release the patient on it.', 'Use it only for static trial fitting, then transfer the pose to a rigid lock (B or K).', 'Validation: compare a static photo at the start and after 20 steps (drift must be under 1°).']),
 'M': dict(corr={'fx': -2}, tool='reprint corrected part', short='printed copy 2° too flexed', bad={'llx': -18, 'kO': 6},
   signs=['Compared with the record of the adjustable unit, the printed leg walks with more knee flexion in early stance', 'Load line about 18 mm further posterior', 'Side photo of the printed part shows 2° more socket flexion than planned'],
   fix=['Compare the STL angles with the recorded alignment: 2° extra flexion came from the export.', 'Correct the geometry by −2° flexion and reprint (trial print in CF-PA first).', 'Side photo of the new part must match the record within ±1°.']),
 'E': dict(corr={'fx': -4}, tool='re-lock to encoder values', short='collar slipped under load', bad={'llx': -20, 'kO': 7, 'drift': 0.6},
   signs=['IMU: socket angle at midstance 9° instead of the planned 5°', 'Encoder on the ball shows 4° rotation since locking: the collar slipped', 'Knee flexion rises slowly from step to step'],
   fix=['Re-align to the recorded encoder values (5° flexion), then lock the collar to the specified torque.', 'Log 50 steps: encoder change must stay under 0.5°.', 'If it slips again, the collar design fails the requirement: escalate to concept C or G.']),
}


# Concept comparison (estimates). ease 1-5 (5 = easiest); home: clinic | manual | guided | semi | auto
# weight g = coupling between socket and pylon; baseline = standard pyramid + tube clamp set (~130 g)
BASE_G = 130
CMP = {
 'A': dict(ease=5, ease_t='Off the shelf; nothing to build', home='manual', home_t='Allen key and slide screws: possible, but no scale or record, so the user cannot tell how far they moved it. Prosthetist only', g=(200, 260), demo=(250, 450), prod=(400, 800), worn=True),
 'B': dict(ease=4, ease_t='Camera ball head + two macro rails for the demo; product needs a Ti ball, collar and scaled slides', home='guided', home_t='One collar and two scaled slides. An app gives "release collar, slide −6 mm, lock", so the user can follow it at home', g=(260, 360), demo=(120, 250), prod=(600, 1200), worn=True),
 'F': dict(ease=3, ease_t='Two long-radius goniometer stages + XY stage; bulky', home='clinic', home_t='Scales on every axis, but too high and heavy to wear; fitting jig only', g=(600, 900), demo=(400, 800), prod=(2000, 4000), worn=False),
 'G': dict(ease=3, ease_t='Hirth rings exist; rockers must be milled or printed', home='guided', home_t='Count teeth: "turn 12 teeth inward". Indexed, repeatable and hard to get wrong: the best manual home option', g=(220, 320), demo=(150, 300), prod=(700, 1500), worn=True),
 'C': dict(ease=3, ease_t='Printed rings, 6 turnbuckles, 12 rod ends; needs the strut calculator', home='guided', home_t='App computes six strut lengths; the user turns six turnbuckles with scales. Possible but slow and error-prone at home', g=(380, 600), demo=(80, 160), prod=(1500, 3000), worn=True),
 'H': dict(ease=4, ease_t='Three struts + one XY rail; fewer parts than the hexapod', home='guided', home_t='Three strut lengths + two slides from the app; simpler than six struts', g=(320, 480), demo=(70, 140), prod=(1000, 2000), worn=True),
 'I': dict(ease=1, ease_t='Research build: 6 actuators, controller, load cell, safety', home='auto', home_t='Fully automated, but too heavy and powered to wear: clinic or treadmill only. Result is transferred to B, G or M', g=(2000, 4000), demo=(2000, 5000), prod=(15000, 40000), worn=False),
 'J': dict(ease=2, ease_t='Six lockable gas/hydraulic cylinders with one shared valve; sealing is the hard part', home='semi', home_t='Open valve, stand evenly, close valve: one action, no tools. The user can redo it at home, guided by video feedback', g=(500, 800), demo=(200, 400), prod=(2000, 4000), worn=True),
 'D': dict(ease=4, ease_t='Any jig (B or C) + standard lamination resin', home='clinic', home_t='One-time: set in the jig, cure. No re-adjustment; a change means cutting and recasting', g=(130, 220), demo=(30, 80), prod=(100, 300), worn=True),
 'K': dict(ease=3, ease_t='Ball in a cup of Field\'s metal + built-in heater and thermostat', home='semi', home_t='Press "heat", adjust while standing, let it cool: no tools. Needs a heater, a battery and a 62 °C safety cut-off', g=(320, 480), demo=(100, 220), prod=(500, 1000), worn=True),
 'L': dict(ease=5, ease_t='Balloon of granules + hand vacuum pump', home='semi', home_t='Pump on and it locks; easy, but too soft for walking: static trial fitting only', g=(250, 400), demo=(30, 60), prod=(300, 600), worn=False),
 'M': dict(ease=4, ease_t='Design is automatic from the recorded alignment; needs a titanium printing (SLM) service', home='clinic', home_t='Not adjustable: a new alignment means a new print. Cheapest daily solution once the alignment is known', g=(80, 160), demo=(5, 20), prod=(200, 600), worn=True),
 'E': dict(ease=4, ease_t='IMU board + encoders + microcontroller with Bluetooth on top of B or C', home='semi', home_t='Turns B or C into guided self-adjustment: the app shows the live angle and says when it matches the target', g=(20, 60), demo=(30, 80), prod=(150, 400), worn=True, addon=True),
}
HOME = {'clinic': ('Clinic only', 0), 'manual': ('Manual, unguided', 1), 'guided': ('Manual, guided', 2), 'semi': ('Semi-automated', 3), 'auto': ('Fully automated', 4)}

ORDER = [c['id'] for c in C]

LIC = {'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/', 'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/', 'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
       'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/', 'CC BY 2.5': 'https://creativecommons.org/licenses/by/2.5/', 'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/', 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/'}
e = html.escape

def wtxt(i):
    m = CMP[i]; lo, hi = m['g']
    if m.get('addon'): return f'+{lo}–{hi} g'
    d0, d1 = lo - BASE_G, hi - BASE_G
    sg = lambda v: ('+' if v > 0 else '−' if v < 0 else '±') + str(abs(v))
    return f'{lo}–{hi} g ({sg(d0)} to {sg(d1)} g)'

def compare_html():
    order = [c for c in C]
    rows = ''
    for c in order:
        m = CMP[c['id']]; hl, hn = HOME[m['home']]
        rows += (f'<tr data-mode="{m["home"]}"><td><a href="concepts/{c["slug"]}.html"><b>{e(c["id"])} · {e(c["title"])}</b></a>{" <span class=pill>recommended</span>" if c.get("rec") else ""}</td>'
                 f'<td><span class="dots" title="{m["ease"]}/5">{"●" * m["ease"]}{"○" * (5 - m["ease"])}</span><br><span class="note">{e(m["ease_t"])}</span></td>'
                 f'<td><span class="hm h{hn}">{e(hl)}</span><br><span class="note">{e(m["home_t"])}</span></td>'
                 f'<td class="num">{wtxt(c["id"])}{"" if m["worn"] else "<br><span class=note>not worn daily</span>"}</td>'
                 f'<td class="num">€{m["demo"][0]:,}–{m["demo"][1]:,}</td><td class="num">€{m["prod"][0]:,}–{m["prod"][1]:,}</td></tr>')
    # weight and cost bars (worn concepts, midpoints)
    def bars(key, unit, mx, fmt):
        out = ''
        for c in order:
            m = CMP[c['id']]; lo, hi = m[key]; w0 = 100 * lo / mx; w1 = 100 * min(hi, mx) / mx
            out += f'<div class="br" data-mode="{m["home"]}"><span>{e(c["id"])}</span><div class="bt"><i class="m-{m["home"]}" style="left:{w0:.1f}%;width:{max(w1 - w0, 0.8):.1f}%"></i>{"<em style=left:" + f"{100 * BASE_G / mx:.1f}" + "%></em>" if key == "g" else ""}</div><span class="num">{fmt(lo, hi)}</span></div>'
        return out
    wb = bars('g', 'g', 1000, lambda a, b: f'{a}–{b} g' if b <= 1000 else f'{a / 1000:.0f}–{b / 1000:.0f} kg')
    cb = bars('prod', '€', 4000, lambda a, b: f'€{a / 1000:.1f}–{b / 1000:.1f}k' if a >= 1000 else f'€{a}–{b:,}')
    return f'''<!--CMP-START-->
<section class="band" id="compare" hidden><div class="in">
<h2>Concept comparison: build, home adjustment, weight, cost</h2>
<p class="lede" style="max-width:75ch">Estimates for orientation, not quotes. Weight is the coupling between socket and pylon; the standard pyramid + tube clamp set weighs about {BASE_G} g. Cost is the parts of a product version without certification (ISO 10328 testing and MDR approval add a lot), plus a lab-demo build.</p>
<div class="mflt" role="group" aria-label="Filter by home adjustment">
<button class="on" data-f="all">All</button>
<button data-f="auto"><i class="m-auto"></i>Fully automated</button>
<button data-f="semi"><i class="m-semi"></i>Semi-automated</button>
<button data-f="guided"><i class="m-guided"></i>Manual, guided</button>
<button data-f="manual"><i class="m-manual"></i>Manual, unguided</button>
<button data-f="clinic"><i class="m-clinic"></i>Clinic only</button>
</div>
<style>
.mflt{{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 6px}}.mflt button{{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:14px;font-weight:600;padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:transparent;color:inherit;cursor:pointer}}
.mflt button.on{{border-color:var(--blue);box-shadow:inset 0 0 0 1px var(--blue)}}.mflt i{{width:12px;height:12px;border-radius:3px;display:inline-block}}
.m-auto{{background:#16a34a!important}}.m-semi{{background:#a855f7!important}}.m-guided{{background:#2563eb!important}}.m-manual{{background:#d97706!important}}.m-clinic{{background:#94a3b8!important}}
#compare .f-off{{display:none}}
</style>
<script>(()=>{{const r=document.getElementById('compare'),B=r.querySelectorAll('.mflt button');B.forEach(b=>b.onclick=()=>{{B.forEach(x=>x.classList.toggle('on',x===b));const f=b.dataset.f;r.querySelectorAll('[data-mode]').forEach(el=>el.classList.toggle('f-off',f!=='all'&&el.dataset.mode!==f));}});}})();</script>
<div class="scroll"><table class="wt cmpt"><thead><tr><th>Concept</th><th>How easy to build<br><span class="note">● = easier</span></th><th>Adjustment at home by the user</th><th>Weight<br><span class="note">vs. standard set</span></th><th>Lab demo</th><th>Product parts</th></tr></thead><tbody>{rows}</tbody></table></div>
<div class="cols2" style="margin-top:20px">
<div><h3>Weight (coupling only)</h3><div class="bars2">{wb}</div><p class="note">Grey marker = standard set ({BASE_G} g). Bars clipped at 1 kg; I (robot) weighs 2–4 kg and is not worn.</p></div>
<div><h3>Product cost estimate</h3><div class="bars2">{cb}</div><p class="note">Bars clipped at €4k; I costs €15–40k.</p></div>
</div>
<div class="cols" style="margin-top:20px">
<div class="card"><h3>Adjustment at home</h3><ul>
<li><span class="hm h4">Fully automated</span> only I, the clinic robot. A worn, motorised coupling would add more than 1 kg and need a battery.</li>
<li><span class="hm h3">Semi-automated</span> J (one valve), K (heat and cool) and E (live read-out on top of B or C): no tools, one action, the app or video confirms the result.</li>
<li><span class="hm h2">Manual, guided</span> G (count teeth) is the safest: indexed steps can't drift. B, then H and C, follow mm and degree scales from an app.</li>
<li><span class="hm h0">Clinic only</span> F, D and M: a jig, a cured part or a printed part.</li>
</ul></div>
<div class="card good"><h3>Best combinations</h3><ul>
<li><b>Lightest and cheapest for daily use:</b> M (80–160 g, €200–600), once the alignment is known.</li>
<li><b>Home fine-tuning with the least risk:</b> G + E, i.e. indexed steps with a live read-out (about €850–1,900).</li>
<li><b>Fastest fitting in the clinic:</b> B + E or C + E to find the alignment, then M for daily wear.</li>
<li><b>Safety for any home adjustment:</b> mechanical end stops at the envelope (±15°/±10°/±15 mm), and a prosthetist approves the range once.</li>
</ul></div>
</div>
</div></section>
<!--CMP-END-->'''

def update_index():
    p = os.path.join(ROOT, 'index.html'); s = open(p).read(); block = compare_html()
    if '<!--CMP-START-->' in s:
        a, b = s.index('<!--CMP-START-->'), s.index('<!--CMP-END-->') + len('<!--CMP-END-->'); s = s[:a] + block + s[b:]
    else:
        s = s.replace('<section class="band" id="sources">', block + '\n<section class="band" id="sources">', 1)
    open(p, 'w').write(s)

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
<p class="fam"><a href="#gait">Gait check ↓</a> · {e(c["fam"])}{" · recommended" if c.get("rec") else ""}</p>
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
<section class="band alt"><div class="in">
<h2>At a glance</h2>
<div class="glance">
<div><span class="gk">Build</span><b>{"●" * CMP[c["id"]]["ease"]}{"○" * (5 - CMP[c["id"]]["ease"])}</b><span class="note">{e(CMP[c["id"]]["ease_t"])}</span></div>
<div><span class="gk">Adjust at home</span><b>{e(HOME[CMP[c["id"]]["home"]][0])}</b><span class="note">{e(CMP[c["id"]]["home_t"])}</span></div>
<div><span class="gk">Weight</span><b>{wtxt(c["id"])}</b><span class="note">{"Added on top of B or C" if CMP[c["id"]].get("addon") else f"Standard pyramid set ≈ {BASE_G} g" + ("" if CMP[c["id"]]["worn"] else "; not worn daily")}</span></div>
<div><span class="gk">Cost estimate</span><b>€{CMP[c["id"]]["prod"][0]:,}–{CMP[c["id"]]["prod"][1]:,}</b><span class="note">Product parts, without certification. Lab demo: €{CMP[c["id"]]["demo"][0]:,}–{CMP[c["id"]]["demo"][1]:,}</span></div>
</div>
<p class="note"><a href="../index.html#compare">Compare all concepts →</a> Estimates for orientation, not quotes.</p>
</div></section>
<section class="band" id="gait"><div class="in">
<h2>Gait check: {e(GAIT[c["id"]]["short"])}</h2>
<p class="note">Simulated walk of the same leg. Deviations are drawn exaggerated; numbers are real values. Dashed line = load line: green in front of the knee, red behind it.</p>
<h3>1 · Walk</h3>
<div class="ft">
<figure class="fbad"><figcaption>✗ False: misaligned</figcaption><canvas id="gvF" aria-label="Misaligned walk"></canvas><ul class="sig">{li(GAIT[c["id"]]["signs"])}</ul></figure>
<div class="farrow" aria-hidden="true">→</div>
<figure class="fgood"><figcaption>✓ True: aligned</figcaption><canvas id="gvT" aria-label="Aligned walk"></canvas></figure>
</div>
<div class="btns gctl"><button id="gplay" class="pri">Pause</button><button id="gslow">Slow motion</button><button id="gov">Hide analysis</button><button id="grec">Record clip (.webm)</button><a id="gdl" hidden>Download clip</a></div>
<h3>2 · Alignment</h3>
<div class="ft">
<figure class="fbad"><figcaption>✗ False setting</figcaption><canvas id="gaF" aria-label="Misaligned socket setting"></canvas></figure>
<div class="farrow chg"><b>Change</b><ul id="gchg"></ul><span class="note">{e(GAIT[c["id"]]["tool"])}</span></div>
<figure class="fgood"><figcaption>✓ True setting</figcaption><canvas id="gaT" aria-label="Aligned socket setting"></canvas></figure>
</div>
<p class="note">Side, front and top views of socket, coupling and foot.</p>
<h3>3 · How to do it</h3>
<ol>{li(GAIT[c["id"]]["fix"])}</ol>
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
<script>window.GAIT={json.dumps({"id": c["id"], "short": GAIT[c["id"]]["short"], "bad": GAIT[c["id"]]["bad"], "corr": GAIT[c["id"]]["corr"], "tool": GAIT[c["id"]]["tool"], "title": c["title"]})};</script>
<script src="gait.js"></script>
</body></html>'''

for i, c in enumerate(C):
    open(os.path.join(ROOT, 'concepts', c['slug'] + '.html'), 'w').write(page(c, i))
json.dump({c['id']: c['slug'] for c in C}, open(os.path.join(ROOT, 'concepts', 'index.json'), 'w'))
update_index()
print('wrote', len(C), 'pages + comparison')
