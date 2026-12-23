# The flower's rim as a line (src/components/hibiscusRim.ts), for the gold line that runs round
# the date's flower once it is scratched free (DateReveal.tsx): the outline of
# public/reveal/hibiscus.webp (the date's flower has the same one), taken in to the middle of
# the gold rim that scripts/cut-hibiscus.cjs paints round it, starting in its top notch, simplified
# to within a pixel. In the picture's own pixels (900 x 827), as the line's viewBox.
# Needs: pip install opencv-python numpy
# Usage: python scripts/hibiscus-rim.py
import os
import cv2, numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
FLOWER = os.path.join(ROOT, "public/reveal/hibiscus.webp")
OUT = os.path.join(ROOT, "src/components/hibiscusRim.ts")
INSET = 2.25  # the rim's middle, px in from the edge (it is 1.5 CSS px wide, at 3 px to one)

alpha = cv2.imread(FLOWER, cv2.IMREAD_UNCHANGED)[..., 3]
h, w = alpha.shape
inside = cv2.distanceTransform((alpha > 127).astype(np.uint8), cv2.DIST_L2, 5)
# the line INSET px in: the edge of what is further in than that, at a tenth of a pixel
big = cv2.resize(inside, (w * 4, h * 4), interpolation=cv2.INTER_LINEAR)
cs, _ = cv2.findContours((big > INSET).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
rim = max(cs, key=len)
rim = cv2.approxPolyDP(rim, 2.4, True)[:, 0].astype(np.float64) / 4  # (to within .6 px)
# start at the top, in the notch between the two upper petals: from there the line runs down
# both sides at once
top = min(range(len(rim)), key=lambda i: np.hypot(rim[i][0] - w / 2, rim[i][1] - 0.08 * h))
rim = np.roll(rim, -top, axis=0)

# relative steps, a tenth of a pixel each, rounded as they go (so the rounding never adds up)
d = [f"M{rim[0][0]:.1f} {rim[0][1]:.1f}"]
start = at = np.round(rim[0] * 10)
length = 0.0
for p in rim[1:]:
    q = np.round(p * 10)
    dx, dy = (q - at) / 10
    d.append(f"l{dx:g} {dy:g}")
    length += np.hypot(dx, dy)
    at = q
d.append("z")
length += np.hypot(*((start - at) / 10))  # (the closing step)

with open(OUT, "w", encoding="utf-8", newline="\n") as f:
    f.write("// The date's flower's rim, as a line: made by scripts/hibiscus-rim.py from\n")
    f.write("// public/reveal/hibiscus.webp (do not edit by hand). In the picture's pixels; starts at the top.\n")
    f.write(f"export const RIM_BOX = {{ width: {w}, height: {h} }};\n")
    f.write(f"/** its length, in the same pixels */\n")
    f.write(f"export const RIM_LENGTH = {length:.1f};\n")
    f.write(f'export const RIM = "{"".join(d)}";\n')
print(len(rim), "points,", sum(len(s) for s in d), "characters")
