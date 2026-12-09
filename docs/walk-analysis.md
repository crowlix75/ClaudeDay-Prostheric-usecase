# Walk-clip analysis

1. Record: phone on a tripod at hip height, 3–4 m from a 6–8 m walkway, ≥ 8 strides, same pace each time (metronome 90 steps/min). Side view: prosthesis toward the camera. Front view: walk toward the camera. Shorts or rolled-up trousers; tape on knee centre and pylon helps.
2. Analyse:
   ```bash
   uv venv -p 3.12 .venv && uv pip install -r tools/walk/requirements.txt
   .venv/bin/python tools/walk/analyse.py side1.mp4 side2.mp4 --pros left --out docs/walk/side
   ```
   The view is detected per clip (hip width vs. torso length). Side view gives stance time, knee flexion at loading response and midstance, heel-off as % of stance, step length and trunk lean per side; front view gives trunk lean per side, strides and step width.
3. Only cropped, blurred stills and `summary.json` go into the repo; raw clips stay out.
