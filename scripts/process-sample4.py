#!/usr/bin/env python3
"""Sample v4 textures: feather-blended head wrap (no hard quarter seams),
photo fabric tiles with diamond quilting stitch for coat/sleeve/pants/scarf."""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, os

SRC = "art-source/media-generation-photorealistic-character-refer-0-fd62af5f-a443-4e98-b807-50f4bf88adfa.webp"
im = Image.open(SRC).convert("RGB")


def fill_green(crop):
    arr = np.asarray(crop).astype(int)
    h, w, _ = arr.shape
    g = (arr[:, :, 1] > 85) & (arr[:, :, 1] > arr[:, :, 0] + 28) & (arr[:, :, 1] > arr[:, :, 2] + 28)
    for y in range(h):
        row_g = g[y]
        if row_g.all():
            arr[y, :] = (96, 78, 74); continue
        idx = np.where(~row_g)[0]
        left, right = idx.min(), idx.max()
        arr[y, :left] = arr[y, left]
        arr[y, right + 1:] = arr[y, right]
        last = left
        for x in range(left, right + 1):
            if not row_g[x]:
                last = x
            else:
                nxt = x
                while nxt <= right and row_g[nxt]:
                    nxt += 1
                arr[y, x] = arr[y, last] if (x - last) <= (nxt - x) else arr[y, min(nxt, right)]
    bad = arr[:, :, 1] > arr[:, :, 0] + 16
    arr[bad, 1] = arr[bad, 0]
    arr[:, :, 1] = np.minimum(arr[:, :, 1], (arr[:, :, 0] + arr[:, :, 2]) // 2 + 22)
    return Image.fromarray(np.clip(arr, 0, 255).astype("uint8"))


def crop(box):
    return fill_green(im.crop(box))


def wrap_blend(front, side, back, w=1024, h=512, feather=56):
    """Quarters side|front|side-mirror|back with horizontal crossfade at joins."""
    q = w // 4
    parts = [side, front, side.transpose(Image.FLIP_LEFT_RIGHT), back]
    parts = [p.resize((q + feather, h)) for p in parts]
    canvas = np.zeros((h, w, 3), float)
    weight = np.zeros((h, w), float)
    for i, p in enumerate(parts):
        arr = np.asarray(p).astype(float)
        x0 = i * q - feather // 2
        ramp = np.ones(q + feather)
        ramp[:feather] = np.linspace(0, 1, feather)
        ramp[-feather:] = np.linspace(1, 0, feather)
        for dx in range(q + feather):
            x = (x0 + dx) % w
            canvas[:, x] += arr[:, dx] * ramp[dx]
            weight[:, x] += ramp[dx]
    canvas /= np.maximum(weight[:, :, None], 1e-6)
    return Image.fromarray(np.clip(canvas, 0, 255).astype("uint8"))


def mirror_tile(img, size=512):
    img = img.resize((size // 2, size // 2))
    out = Image.new("RGB", (size, size))
    out.paste(img, (0, 0))
    out.paste(img.transpose(Image.FLIP_LEFT_RIGHT), (size // 2, 0))
    out.paste(img.transpose(Image.FLIP_TOP_BOTTOM), (0, size // 2))
    out.paste(img.transpose(Image.ROTATE_180), (size // 2, size // 2))
    return out


def quilt(img, step=86, dark=(38, 16, 34), light=(150, 105, 140)):
    """Diamond quilting stitch lines + puff shading."""
    w, h = img.size
    shade = Image.new("L", (w, h), 128)
    sd = ImageDraw.Draw(shade)
    for d in range(-h, w + h, step):
        sd.line([(d, 0), (d + h, h)], fill=104, width=9)
        sd.line([(d, 0), (d - h, h)], fill=104, width=9)
        sd.line([(d + 5, 0), (d + h + 5, h)], fill=146, width=5)
        sd.line([(d + 5, 0), (d - h + 5, h)], fill=146, width=5)
    shade = shade.filter(ImageFilter.GaussianBlur(4))
    arr = np.asarray(img).astype(float) * (np.asarray(shade).astype(float)[:, :, None] / 128.0)
    out = Image.fromarray(np.clip(arr, 0, 255).astype("uint8"))
    dr = ImageDraw.Draw(out)
    for d in range(-h, w + h, step):
        dr.line([(d, 0), (d + h, h)], fill=dark, width=2)
        dr.line([(d, 0), (d - h, h)], fill=dark, width=2)
    return out


os.makedirs("art-source", exist_ok=True)
# head: tighter crops (less background strip), feather blended
wrap_blend(crop((340, 38, 456, 202)), crop((952, 38, 1078, 202)),
           crop((1590, 38, 1710, 202)), 1024, 512).save(
    "art-source/sample4-head.webp", quality=90)
# coat fabric: plain quilted area left of placket, mirrored tile + stitch
quilt(mirror_tile(crop((292, 300, 372, 470)))).save(
    "art-source/sample4-coat.webp", quality=90)
# sleeve fabric
quilt(mirror_tile(crop((222, 320, 282, 520))), step=72).save(
    "art-source/sample4-sleeve.webp", quality=90)
# pants fabric (grey cotton, horizontal quilt rows subtle)
pants = mirror_tile(crop((410, 700, 500, 920)))
arr = np.asarray(pants).astype(float)
for y in range(pants.size[1]):
    arr[y] *= 0.94 + 0.06 * np.sin(y / 26.0)
Image.fromarray(np.clip(arr, 0, 255).astype("uint8")).save(
    "art-source/sample4-pants.webp", quality=90)
# scarf knit photo tile
mirror_tile(crop((330, 190, 470, 300))).save(
    "art-source/sample4-scarf.webp", quality=90)
print("done", [(f, os.path.getsize("art-source/" + f)) for f in
               sorted(os.listdir("art-source")) if f.startswith("sample4")])

# face patch texture: photo face padded on skin canvas, feather alpha
from PIL import ImageDraw as _D, ImageFilter as _F
_face = crop((340, 62, 457, 202)).resize((448, 468))
_canvas = Image.new("RGB", (512, 512), (182, 140, 112))
_arr = np.asarray(_canvas).astype(float)
for _y in range(512):
    _arr[_y] *= 0.92 + 0.1 * (_y / 512)
_canvas = Image.fromarray(np.clip(_arr, 0, 255).astype("uint8"))
_mask = Image.new("L", _face.size, 0)
_D.Draw(_mask).rounded_rectangle([4, 4, 444, 464], radius=80, fill=255)
_canvas.paste(_face, (32, 22), _mask.filter(_F.GaussianBlur(14)))
_am = Image.new("L", (512, 512), 0)
_D.Draw(_am).rounded_rectangle([8, 8, 504, 504], radius=120, fill=255)
_out = _canvas.convert("RGBA")
_out.putalpha(_am.filter(_F.GaussianBlur(24)))
_out.save("art-source/sample4-face.png")
print("face done")
