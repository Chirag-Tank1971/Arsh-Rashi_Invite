# The musicians behind the girls on the mehendi card (image.life.video in wedding.ts):
# two Turkish drummers from a clip on white (assets-source/cards-with-names/
# gemini_generated_video_c90bf7a3.mp4) set into the painting, seated in the arch behind the
# women, who stay in front of them. Each frame is that patch of the painting with
# the drummers in it, so the clip needs no transparency (which iPhones cannot play); a mask
# (where the drummers ever are, a little wider) shows only them, so the rest of the patch is
# always the painting itself. The clip's end runs into its start, so it loops without a jump.
#   mehendi-musicians.mp4   the clip, silent         mehendi-musicians.webp  its first frame
#   mehendi-musicians-mask.png
# Needs: pip install opencv-python numpy imageio-ffmpeg
# Usage: python scripts/mehendi-musicians.py public/events/life
import os, subprocess, sys
import cv2, numpy as np
import imageio_ffmpeg

ROOT = os.path.join(os.path.dirname(__file__), "..")
CLIP = os.path.join(ROOT, "assets-source/cards-with-names/gemini_generated_video_c90bf7a3.mp4")
PICTURE = os.path.join(ROOT, "public/events/mehendi.webp")  # 1080 x 2340, as the card shows it
OUT = sys.argv[1]

# where the drummers sit, px on the picture: the middle of the pair at x CX, the tops of their
# fezzes at y TOP, at SCALE of the clip (as in the layout the couple picked: the pair in the
# middle of the arch, behind the women, their shoes between the two girls in front)
CX, TOP, SCALE = 540, 1411, 0.787
CLIP_CX, CLIP_TOP = 623.5, 87  # the pair's middle and their fezzes' tops in the clip (1280 x 720)
CLIP_BOX = (194, 87, 1053, 693)  # the pair in the clip: left, top, right, bottom
SEAM = 24  # frames over which the clip's end fades into its start

picture = cv2.imread(PICTURE)
# the patch: the pair as placed, with room round them (even sizes, for the video)
PX = int(CX + (CLIP_BOX[0] - CLIP_CX) * SCALE) - 12
PY = int(TOP - 28)
PW = (int(CX + (CLIP_BOX[2] - CLIP_CX) * SCALE) + 12 - PX + 1) // 2 * 2
PH = (int(TOP + (CLIP_BOX[3] - CLIP_TOP) * SCALE) + 12 - PY + 1) // 2 * 2
patch = picture[PY:PY + PH, PX:PX + PW].astype(np.float32)

# ---- the women in front: what is darker or more colourful than the wall around it, the holes
#      in it (faces) filled. (Not what is paler: the painting leaves a pale halo round the
#      figures, which would show as a white rim between a girl's hair and a drummer.) ----
lab = cv2.cvtColor(picture[PY:PY + PH, PX:PX + PW], cv2.COLOR_BGR2LAB).astype(np.float32)
wall = cv2.cvtColor(picture[1617:1652, 420:580], cv2.COLOR_BGR2LAB).astype(np.float32).reshape(-1, 3).mean(0)  # bare wall
darker = wall[0] - lab[..., 0]
tint = np.sqrt(((lab[..., 1:] - wall[1:]) ** 2).sum(-1))
faint = ((darker > 8) | (tint > 7)).astype(np.uint8)  # (not the bare wall, roughly)
# the wall as it is here: the painting's washes (pink, a ghost of leaves) blurred out of the bare wall
bare = 1 - cv2.dilate(faint, np.ones((21, 21), np.uint8)).astype(np.float32)
num, den = cv2.GaussianBlur(lab * bare[..., None], (0, 0), 30), cv2.GaussianBlur(bare, (0, 0), 30)[..., None]
local = np.where(den > 1e-3, num / np.maximum(den, 1e-3), wall)
darker = local[..., 0] - lab[..., 0]
tint = np.sqrt(((lab[..., 1:] - local[..., 1:]) ** 2).sum(-1))
strong = ((darker > 14) | (tint > 12)).astype(np.uint8)
faint = ((darker > 8) | (tint > 7)).astype(np.uint8)
painted = strong | (faint & cv2.dilate(strong, np.ones((5, 5), np.uint8)))  # (a figure's soft edge too)
front = cv2.morphologyEx(painted, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
flood = front * 255
reach = np.zeros((PH + 2, PW + 2), np.uint8)
for x in range(0, PW, 4):  # the wall, flooded from the top edge; what it cannot reach is in front
    if flood[0, x] == 0:
        cv2.floodFill(flood, reach, (x, 0), 128)
front = (flood != 128).astype(np.uint8)
n, label, stats, _ = cv2.connectedComponentsWithStats(front)
keep = np.zeros(front.shape, np.float32)  # (not the specks of watercolour on the wall)
for i in range(1, n):
    if stats[i, cv2.CC_STAT_AREA] > 400:
        keep[label == i] = 1
# a figure's painted edge is its colour mixed with the paper: how much of each, from the paper
# there and the figure's colour just inside; where a drummer shows, he takes the paper's share
paper = cv2.GaussianBlur(patch * bare[..., None], (0, 0), 30) / np.maximum(den, 1e-3)
inner = cv2.erode(keep, np.ones((11, 11), np.uint8))
fn, fd = cv2.GaussianBlur(patch * inner[..., None], (0, 0), 4), cv2.GaussianBlur(inner, (0, 0), 4)
figure = np.where(fd[..., None] > .05, fn / np.maximum(fd, 1e-3)[..., None], (45, 45, 50))  # (or hair's)
d = paper - figure
dd = (d * d).sum(-1)
share = np.clip(((paper - patch) * d).sum(-1) / np.maximum(dd, 1), 0, 1)
share = np.where(dd > 25 ** 2, share, 1)  # (where the figure is as pale as the paper, all of it)
# (only a mix with something darker is unmixed: what is about as pale as the paper is either a
# pale part of a figure, a petal, kept whole, or paper the matte took in, which a drummer covers)
light = lambda bgr: cv2.cvtColor(np.clip(bgr, 0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32)
pale = light(patch) > light(paper) - 20
# paper, if it runs out to the bare wall through pale pixels; a petal, if an outline closes it in
edge = (keep > 0) & (inner == 0)
n, label = cv2.connectedComponents(((pale & edge) | (keep == 0)).astype(np.uint8), connectivity=4)
paper_like = np.isin(label, np.unique(label[keep == 0]))
share = np.where(pale, (~paper_like).astype(np.float32), share)
behind = 1 - np.where(inner > 0, 1, np.where(keep > 0, share, 0)).astype(np.float32)
under = np.where(keep[..., None] > 0, paper, patch)  # what a drummer covers: the paper, at a figure's edge

# ---- the clip: every frame, its end faded into its start ----
cap = cv2.VideoCapture(CLIP)
frames = []
while True:
    ok, f = cap.read()
    if not ok:
        break
    frames.append(f.astype(np.float32))
fps = cap.get(cv2.CAP_PROP_FPS) or 24
loop = len(frames) - SEAM
for i in range(SEAM):
    t = (i + 1) / (SEAM + 1)
    t = t * t * (3 - 2 * t)  # (eased, so the fade has no corner at either end)
    frames[i] = frames[loop + i] * (1 - t) + frames[i] * t
frames = frames[:loop]

fh, fw = frames[0].shape[:2]
sw, sh = round(fw * SCALE), round(fh * SCALE)
ox, oy = round(CX - CLIP_CX * SCALE) - PX, round(TOP - CLIP_TOP * SCALE) - PY
x0, y0, x1, y1 = max(0, ox), max(0, oy), min(PW, ox + sw), min(PH, oy + sh)


def drummers(f):
    """The drummers of one frame, cut from the white around them (flooded in from the frame's
    corners), scaled into the patch: premultiplied colour and coverage."""
    img = np.clip(f, 0, 255).astype(np.uint8)
    m = np.zeros((fh + 2, fw + 2), np.uint8)
    for c in [(0, 0), (fw - 1, 0), (0, fh - 1), (fw - 1, fh - 1)]:
        cv2.floodFill(img, m, c, (0, 0, 0), (6, 6, 6), (6, 6, 6), cv2.FLOODFILL_MASK_ONLY | (255 << 8))
    a = cv2.GaussianBlur(1 - m[1:-1, 1:-1].astype(np.float32) / 255, (5, 5), 0)
    pm = cv2.resize(f * a[..., None], (sw, sh), interpolation=cv2.INTER_AREA)
    aa = cv2.resize(a, (sw, sh), interpolation=cv2.INTER_AREA)
    cpm = np.zeros_like(patch)
    ca = np.zeros(patch.shape[:2], np.float32)
    cpm[y0:y1, x0:x1] = pm[y0 - oy:y1 - oy, x0 - ox:x1 - ox]
    ca[y0:y1, x0:x1] = aa[y0 - oy:y1 - oy, x0 - ox:x1 - ox]
    return cpm, ca


ff = imageio_ffmpeg.get_ffmpeg_exe()
enc = subprocess.Popen([
    ff, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{PW}x{PH}", "-r", str(fps), "-i", "-",
    "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-profile:v", "high",
    "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
    "-x264-params", "colorprim=bt709:transfer=iec61966-2-1:colormatrix=bt709:range=tv",
    "-movflags", "+faststart", os.path.join(OUT, "mehendi-musicians.mp4"),
], stdin=subprocess.PIPE)
seen = np.zeros(patch.shape[:2], np.float32)  # where the drummers ever show
for k, f in enumerate(frames):
    cpm, ca = drummers(f)
    vis = ca * behind
    out = np.clip(patch + behind[..., None] * (cpm - ca[..., None] * under), 0, 255).astype(np.uint8)
    seen = np.maximum(seen, vis)
    enc.stdin.write(out.tobytes())
    if k == 0:
        cv2.imwrite(os.path.join(OUT, "mehendi-musicians.webp"), out, [cv2.IMWRITE_WEBP_QUALITY, 90])
enc.stdin.close()
enc.wait()

# the mask: where they ever show, 6 px wider, its edge softened (white, its alpha the mask)
m = cv2.dilate((seen > 0.02).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
m = cv2.GaussianBlur(m.astype(np.float32), (9, 9), 0)
rgba = np.dstack([np.full(m.shape, 255, np.uint8)] * 3 + [np.round(m * 255).astype(np.uint8)])
cv2.imwrite(os.path.join(OUT, "mehendi-musicians-mask.png"), rgba)

pct = lambda v, of: round(v / of * 10000) / 100
print(len(frames), "frames;", "area", [pct(PX, 1080), pct(PY, 2340), pct(PW, 1080), pct(PH, 2340)])
