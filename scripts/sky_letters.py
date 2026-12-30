"""Regenerate finale sparks from the bundled brush font (fontTools, Pillow)."""
import base64
import io
import random
from pathlib import Path
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

dist = Path(__file__).resolve().parents[1] / 'dist'
tt = TTFont(dist / 'assets/brush.woff')
tt.flavor = None
buf = io.BytesIO()
tt.save(buf)
buf.seek(0)
font = ImageFont.truetype(buf, 230)
rng = random.Random(82)


def sparks(letter):
    mask = Image.new('L', (320, 320))
    ImageDraw.Draw(mask).text((32, 0), letter, fill=255, font=font)
    mask = mask.crop(mask.getbbox()).resize((234, 234))
    points = bytearray()
    # One spark per occupied cell. Keep thin brush tips near the ink.
    for y in range(0, 234, 9):
        for x in range(0, 234, 9):
            ink = [(i, j) for i in range(x, x+9) for j in range(y, y+9)
                   if mask.getpixel((i, j)) > 120]
            if len(ink) >= 8:
                point = rng.choice(ink)
                for axis in range(2):
                    mean = sum(p[axis] for p in ink) / len(ink)
                    points.append(round(.52 * mean + .48 * point[axis]))
    print(letter, len(points)//2)
    return base64.b64encode(points).decode()


js = dist / 'village.js'
before, block = js.read_text().split('  const brushSparks=[\n')
_, after = block.split('  ]; // end brushSparks')
data = ''.join(f'    "{sparks(c)}",\n' for c in '新年快乐')
js.write_text(before + '  const brushSparks=[\n' + data + '  ]; // end brushSparks' + after)
