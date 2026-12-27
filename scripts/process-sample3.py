#!/usr/bin/env python3
"""Sample v3: split green-screen 3-view sheet into wrap textures for photo-shell NPC."""
from PIL import Image
import numpy as np, os

SRC = "art-source/media-generation-photorealistic-character-refer-0-fd62af5f-a443-4e98-b807-50f4bf88adfa.webp"
im = Image.open(SRC).convert("RGB")
a = np.asarray(im).astype(int)
green = (a[:, :, 1] > 140) & (a[:, :, 1] > a[:, :, 0] + 55) & (a[:, :, 1] > a[:, :, 2] + 55)


def fill_green(crop):
    """Extend nearest non-green pixel horizontally per row (kills green fringe)."""
    arr = np.asarray(crop).astype(int)
    h, w, _ = arr.shape
    g = (arr[:, :, 1] > 85) & (arr[:, :, 1] > arr[:, :, 0] + 28) & (arr[:, :, 1] > arr[:, :, 2] + 28)
    for y in range(h):
        row_g = g[y]
        if row_g.all():
            arr[y, :] = (70, 45, 60)
            continue
        idx = np.where(~row_g)[0]
        left = idx.min(); right = idx.max()
        arr[y, :left] = arr[y, left]
        arr[y, right + 1:] = arr[y, right]
        # interior green gaps: nearest neighbour fill
        last = left
        for x in range(left, right + 1):
            if not row_g[x]:
                last = x
            else:
                nxt = x
                while nxt <= right and row_g[nxt]:
                    nxt += 1
                arr[y, x] = arr[y, last] if (x - last) <= (nxt - x) else arr[y, min(nxt, right)]
    # despill residual green tint; kill green-dominant streaks outright
    bad = arr[:, :, 1] > arr[:, :, 0] + 16
    arr[bad, 1] = arr[bad, 0]
    arr[:, :, 1] = np.minimum(arr[:, :, 1], (arr[:, :, 0] + arr[:, :, 2]) // 2 + 22)
    return Image.fromarray(np.clip(arr, 0, 255).astype("uint8"))


def crop(box):
    return fill_green(im.crop(box))


def wrap(front, side, back, w=1024, h=512):
    """Quarters: left-side | front | right-side(mirrored) | back."""
    q = w // 4
    canvas = Image.new("RGB", (w, h))
    canvas.paste(side.resize((q, h)), (0, 0))
    canvas.paste(front.resize((q, h)), (q, 0))
    canvas.paste(side.transpose(Image.FLIP_LEFT_RIGHT).resize((q, h)), (2 * q, 0))
    canvas.paste(back.resize((q, h)), (3 * q, 0))
    return canvas


os.makedirs("art-source", exist_ok=True)
# head: face front / profile / hair back
wrap(crop((332, 42, 464, 205)), crop((938, 42, 1092, 205)),
     crop((1582, 42, 1718, 205)), 1024, 512).save("art-source/sample3-head.webp", quality=88)
# scarf band
wrap(crop((298, 168, 495, 315)), crop((918, 168, 1095, 305)),
     crop((1548, 172, 1752, 262)), 1024, 256).save("art-source/sample3-scarf.webp", quality=88)
# coat torso (body only, arms separate)
wrap(crop((272, 238, 520, 652)), crop((902, 238, 1158, 652)),
     crop((1518, 238, 1778, 652)), 1024, 640).save("art-source/sample3-coat.webp", quality=88)
# sleeve arm
wrap(crop((214, 252, 288, 632)), crop((942, 258, 1040, 632)),
     crop((1468, 252, 1544, 632)), 512, 640).save("art-source/sample3-sleeve.webp", quality=88)
# trouser leg (front right leg / side leg / back right leg)
wrap(crop((392, 638, 518, 1052)), crop((392, 638, 518, 1052)),
     crop((1642, 638, 1768, 1052)), 512, 640).save("art-source/sample3-pants.webp", quality=88)
# hand patch (front left hand, green keyed to alpha)
hand = im.crop((208, 618, 278, 712)).convert("RGBA")
ha = np.asarray(hand).astype(int)
hg = (ha[:, :, 1] > 140) & (ha[:, :, 1] > ha[:, :, 0] + 55) & (ha[:, :, 1] > ha[:, :, 2] + 55)
ha[hg, 3] = 0
Image.fromarray(np.clip(ha, 0, 255).astype("uint8")).save("art-source/sample3-hand.png")
# face close crop for plan B
crop((330, 55, 465, 200)).save("art-source/sample3-face.webp", quality=90)
print("done", [f for f in sorted(os.listdir("art-source")) if f.startswith("sample3")])

# scarf front crop + coat fabric tile for plan B / scarf tail
crop((320, 242, 478, 332)).save("art-source/sample3-scarf-front.webp", quality=90)
crop((308, 330, 374, 525)).save("art-source/sample3-coat-fabric.webp", quality=90)
