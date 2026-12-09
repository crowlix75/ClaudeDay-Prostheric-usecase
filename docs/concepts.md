# Coupling concepts (interim)

Problem: bench alignment always starts from catalogue positions; pyramids tilt about themselves, so each angle change also moves the load line. Assumption: the socket fits perfectly.

| Family | Concept | Lock | Role |
|---|---|---|---|
| Serial | A Pyramid + slide (today) | 4 set screws | Baseline |
| Serial | **B Ball-lock + X–Y slide** | One collar + 2 slide screws | Physical demo part, take-home leg |
| Serial | F Goniometer cradle (arc centred on MPT point) | Clamp per axis | Clinic jig, fully decoupled |
| Serial | G Serrated (Hirth) faces | Form fit, 1° steps | Robust definitive |
| Parallel | **C Manual hexapod** (Stewart / Taylor-frame) | 6 scaled turnbuckle struts | Alignment unit, virtual pivot |
| Parallel | H Tripod 3-RPS + slide | 3 struts | Cheaper hexapod |
| Parallel | I Motorised hexapod | Motor brakes | Research: automatic dynamic alignment |
| Parallel | J Hydraulic-lock hexapod | One valve | Free-float, single lock |
| Lock-anywhere | D Set-and-cure | Resin | Definitive after alignment |
| Lock-anywhere | K Phase-change (LMPA / thermoplastic) | Heat, align, cool | Light, re-heatable |
| Lock-anywhere | L Jamming | Vacuum | Trial stage |
| Digital | M Printed patient adapter | One part | Definitive copy |
| Sensing | E Sensors on B or C | IMU + encoders | Records final alignment |

Recommendation: find the alignment on C with the pivot at the socket MPT point, then copy into B, K or M. Demo: B physical, C simulated.

Proposed envelope (to confirm with a prosthetist): sagittal ±15°, coronal ±10°, A–P ±15 mm, M–L ±10 mm, rotation ±20°, height ±10 mm.

Finding from the hexapod model: pivoting about the MPT point decouples angle and load line (0 mm shift vs 29 mm for 12° about the coupling), but needs about ±15 mm strut stroke instead of ±7 mm.
