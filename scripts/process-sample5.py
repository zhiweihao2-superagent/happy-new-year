#!/usr/bin/env python3
"""Sample v5 face A: stylized storybook face (generated) -> feathered patch
texture matching the v4 face-patch UV (eyes ~45% from top, mouth ~78%)."""
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
import os

SRC = "art-source/media-generation-0-f69eae89-997f-4019-b13a-9369d897fb0e.webp"
im = Image.open(SRC).convert("RGB")  # 1408x1760
# face crop: forehead hairline to chin, centred on face (cx~670)
face = im.crop((300, 400, 1040, 1360))  # 740x960, eyes y~800 -> 42%
face = ImageEnhance.Color(face).enhance(0.82)      # night: less saturated
face = ImageEnhance.Brightness(face).enhance(0.94)
face = face.resize((424, 478))

# skin canvas close to the illustration's skin tone, soft vertical gradient
canvas = Image.new("RGB", (512, 512), (222, 168, 128))
px = canvas.load()
for y in range(512):
    f = 1.0 - 0.10 * (y / 512)
    for x in range(512):
        px[x, y] = (int(222 * f), int(168 * f), int(128 * f))
mask = Image.new("L", face.size, 0)
ImageDraw.Draw(mask).ellipse([6, 4, 418, 474], fill=255)
canvas.paste(face, (44, 16), mask.filter(ImageFilter.GaussianBlur(16)))

am = Image.new("L", (512, 512), 0)
ImageDraw.Draw(am).rounded_rectangle([10, 8, 502, 504], radius=130, fill=255)
out = canvas.convert("RGBA")
out.putalpha(am.filter(ImageFilter.GaussianBlur(26)))
out.save("art-source/sample5-face.png")
print("done", os.path.getsize("art-source/sample5-face.png"))
