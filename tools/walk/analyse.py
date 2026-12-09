"""Walk-clip alignment analysis (frontal and side view) with MediaPipe Pose.

Usage (see docs/walk-analysis.md):
  python tools/walk/analyse.py CLIP.mp4 [CLIP2.mp4 ...] --pros left --out docs/walk/side
Writes <out>/summary.json and privacy-safe stills (below the face, background blurred, chest pixelated).
The view (side or front) is detected per clip from how far the hips travel across the frame.
"""
import argparse, json, math, os, urllib.request
import cv2, numpy as np, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions

MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_heavy/float16/latest/pose_landmarker_heavy.task'
IDX = dict(ls=11, rs=12, lh=23, rh=24, lk=25, rk=26, la=27, ra=28, lhe=29, rhe=30, lt=31, rt=32)


def model_path():
    p = os.path.expanduser('~/.cache/free-align/pose_heavy.task')
    if not os.path.exists(p):
        os.makedirs(os.path.dirname(p), exist_ok=True); urllib.request.urlretrieve(MODEL_URL, p)
    return p


def track(path):
    lm = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=model_path()), running_mode=vision.RunningMode.VIDEO))
    cap = cv2.VideoCapture(path); fps = cap.get(cv2.CAP_PROP_FPS) or 30; rows = []; i = 0; w = h = 0
    while True:
        ok, fr = cap.read()
        if not ok: break
        h, w = fr.shape[:2]
        r = lm.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)), int(i * 1000 / fps))
        if r.pose_landmarks:
            p = r.pose_landmarks[0]
            rows.append({'i': i, **{k: (p[j].x * w, p[j].y * h, p[j].visibility) for k, j in IDX.items()}})
        i += 1
    return dict(fps=fps, w=w, h=h, n=i, rows=rows)


def ang(a, b):  # angle of vector a->b from vertical (image y down), degrees, + toward +x
    return math.degrees(math.atan2(b[0] - a[0], b[1] - a[1]))


def sm(x, k=5): return np.convolve(x, np.ones(k) / k, 'same')


def runs(mask, minlen):
    out, i = [], 0
    while i < len(mask):
        if mask[i]:
            j = i
            while j + 1 < len(mask) and mask[j + 1]: j += 1
            if j - i + 1 >= minlen: out.append((i, j))
            i = j + 1
        else: i += 1
    return out


def analyse(trk, pros):
    R = trk['rows']; fps = trk['fps']
    A = lambda n, j: np.array([r[n][j] for r in R])
    P, S = ('l', 'r') if pros == 'left' else ('r', 'l')
    mhx = (A('lh', 0) + A('rh', 0)) / 2
    # side view: the two hips overlap, so hip width is small against torso length (front ~0.4, side < 0.2)
    torso = np.hypot((A('ls', 0) + A('rs', 0)) / 2 - mhx, (A('ls', 1) + A('rs', 1)) / 2 - (A('lh', 1) + A('rh', 1)) / 2)
    ratio = float(np.median(np.hypot(A('lh', 0) - A('rh', 0), A('lh', 1) - A('rh', 1)) / torso))
    view = 'side' if ratio < 0.25 else 'front'
    legL = np.median(np.hypot(A('lh', 0) - A('la', 0), A('lh', 1) - A('la', 1)))  # px, hip to ankle
    res = dict(view=view, hip_torso_ratio=round(ratio, 2), frames=len(R), seconds=round(trk['n'] / fps, 2))
    if view == 'side':
        dirn = np.sign(mhx[-1] - mhx[0]) or 1  # +1 walking to image right
        def knee(s):  # flexion: angle between thigh and shank
            th = np.array([ang((r[s + 'h'][0], r[s + 'h'][1]), (r[s + 'k'][0], r[s + 'k'][1])) for r in R])
            shk = np.array([ang((r[s + 'k'][0], r[s + 'k'][1]), (r[s + 'a'][0], r[s + 'a'][1])) for r in R])
            return sm((th - shk) * dirn, 3)
        msx, msy, mhy = (A('ls', 0) + A('rs', 0)) / 2, (A('ls', 1) + A('rs', 1)) / 2, (A('lh', 1) + A('rh', 1)) / 2
        trunk = sm(np.degrees(np.arctan2((msx - mhx) * dirn, mhy - msy)), 3)  # + = forward lean
        out = {}
        for tag, s in (('pros', P), ('sound', S)):
            vx = np.abs(np.gradient(sm(A(s + 'a', 0)))) / legL
            stance = runs(vx < 0.006, int(0.25 * fps))
            kn = knee(s); heel = A(s + 'he', 1); toe = A(s + 't', 1)
            st = []
            for a, b in stance:
                n = b - a + 1; lr = kn[a:a + max(2, n // 4)]; ms = kn[a + n // 4:a + 3 * n // 4]
                ho = next((k for k in range(n // 3, n) if heel[a + k] < np.median(heel[a:a + n // 2]) - 0.02 * legL), None)
                st.append(dict(t0=round(a / fps, 2), stance_s=round(n / fps, 2), knee_lr=round(float(lr.max()), 1), knee_ms=round(float(ms.min()), 1),
                               heel_off_pct=round(100 * ho / n) if ho else None, trunk=round(float(trunk[a:b + 1].mean()), 1)))
            out[tag] = st
        # step length: ankle x distance when the leading foot starts stance, / leg length
        steps = []
        for tag, s, o in (('pros', P, S), ('sound', S, P)):
            for st in out[tag]:
                k = int(st['t0'] * fps)
                steps.append(dict(lead=tag, t=st['t0'], length=round(float(abs(A(s + 'a', 0)[k] - A(o + 'a', 0)[k]) / legL), 2)))
        res.update(stances=out, steps=steps)
        m = lambda L, k: round(float(np.mean([x[k] for x in L if x[k] is not None])), 2) if any(x[k] is not None for x in L) else None
        res['summary'] = {tag: dict(n=len(out[tag]), stance_s=m(out[tag], 'stance_s'), knee_lr=m(out[tag], 'knee_lr'), knee_ms=m(out[tag], 'knee_ms'),
                                    heel_off_pct=m(out[tag], 'heel_off_pct'), trunk=m(out[tag], 'trunk'),
                                    step_len=m([x for x in steps if x['lead'] == tag], 'length')) for tag in ('pros', 'sound')}
        res['targets'] = dict(knee_lr='8-20 deg', knee_ms='0-10 deg', heel_off_pct='60-80 % of stance', stance_ratio='>= 0.9 pros/sound', step_len_ratio='0.9-1.1')
    else:
        sc = np.hypot(A('lh', 0) - A('rh', 0), A('lh', 1) - A('rh', 1))
        msx, msy = (A('ls', 0) + A('rs', 0)) / 2, (A('ls', 1) + A('rs', 1)) / 2; mhy = (A('lh', 1) + A('rh', 1)) / 2
        lean = sm(np.degrees(np.arctan2(msx - mhx, mhy - msy)), 3) * (1 if pros == 'left' else -1)
        from scipy.signal import find_peaks
        pk, _ = find_peaks(lean, distance=int(0.6 * fps), prominence=3); tr, _ = find_peaks(-lean, distance=int(0.6 * fps), prominence=3)
        res['summary'] = dict(lean_pros=round(float(lean[pk].mean()), 1) if len(pk) else None, lean_sound=round(float(-lean[tr].mean()), 1) if len(tr) else None,
                              strides=max(0, len(pk) - 1), step_width=round(float(np.median(np.abs(A('la', 0) - A('ra', 0)) / sc)), 2))
    return res


def stills(path, frames, out, stem):
    lm = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=model_path()), running_mode=vision.RunningMode.IMAGE, output_segmentation_masks=True))
    cap = cv2.VideoCapture(path); saved = []
    for tag, fi in frames:
        cap.set(cv2.CAP_PROP_POS_FRAMES, fi); ok, fr = cap.read()
        if not ok: continue
        h, w = fr.shape[:2]; r = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)))
        if not r.pose_landmarks: continue
        p = r.pose_landmarks[0]; Q = lambda i: np.array([p[i].x * w, p[i].y * h])
        mk = r.segmentation_masks[0].numpy_view(); mk = mk[..., 0] if mk.ndim == 3 else mk
        mk = cv2.GaussianBlur((mk > 0.5).astype(np.float32), (21, 21), 0)[..., None]
        img = (fr * mk + cv2.GaussianBlur(fr, (0, 0), 18) * (1 - mk)).astype(np.uint8)
        ls, rs, lh, rh = Q(11), Q(12), Q(23), Q(24); ms, mh = (ls + rs) / 2, (lh + rh) / 2; L = np.linalg.norm(ms - mh)
        x0, x1, y0, y1 = int(ms[0] - .6 * L), int(ms[0] + .6 * L), int(ms[1]), int(ms[1] + .8 * (mh[1] - ms[1]))
        roi = img[max(0, y0):y1, max(0, x0):x1]
        if roi.size: img[max(0, y0):y1, max(0, x0):x1] = cv2.resize(cv2.resize(roi, (max(1, roi.shape[1] // 16), max(1, roi.shape[0] // 16))), (roi.shape[1], roi.shape[0]), interpolation=cv2.INTER_NEAREST)
        for a, b, col in ((23, 25, (80, 80, 255)), (25, 27, (80, 80, 255)), (24, 26, (190, 190, 190)), (26, 28, (190, 190, 190)), (11, 23, (255, 200, 60))):
            cv2.line(img, tuple(Q(a).astype(int)), tuple(Q(b).astype(int)), col, 3)
        top = int(min(ls[1], rs[1]) + .15 * L); ys = [p[i].y * h for i in (27, 28, 29, 30, 31, 32)]; xs = [p[i].x * w for i in IDX.values()]
        crop = img[max(0, top):int(min(h, max(ys) + .2 * L)), int(max(0, min(xs) - .4 * L)):int(min(w, max(xs) + .4 * L))]
        fn = f'{out}/{stem}-{tag}.jpg'; cv2.imwrite(fn, crop, [cv2.IMWRITE_JPEG_QUALITY, 82]); saved.append(fn)
    return saved


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('clips', nargs='+'); ap.add_argument('--pros', choices=['left', 'right'], default='left'); ap.add_argument('--out', default='docs/walk/side')
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); allres = {}
    for n, c in enumerate(a.clips, 1):
        trk = track(c); res = analyse(trk, a.pros); stem = f'clip{n}'
        if res['view'] == 'side' and res['stances']['pros']:
            fps = trk['fps']; st = res['stances']['pros'][len(res['stances']['pros']) // 2]; k = int(st['t0'] * fps); d = int(st['stance_s'] * fps)
            res['stills'] = stills(c, [('pros-heelstrike', k), ('pros-midstance', k + d // 2), ('pros-heeloff', k + int(d * .8))], a.out, stem)
        allres[stem] = {'file': os.path.basename(c), **res}
        print(stem, res['view'], json.dumps(res.get('summary')))
    json.dump(allres, open(f'{a.out}/summary.json', 'w'), indent=1)
