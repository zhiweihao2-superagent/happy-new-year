"""把第三轮写实素材内嵌为 data URI 生成 dist/real-assets.js。
GitHub 连接器只能推 UTF-8 文本，二进制 webp 无法直推（上一轮同理内嵌 style.css）。
运行版图片源文件在 art-source/processed/（process-art.py 产出）。"""
import base64
import json
from pathlib import Path

base = Path(__file__).resolve().parents[1]
assets = base / "art-source" / "processed"
names = (
    ["facade", "ground", "river", "river-far", "far-south", "far-east", "far-west", "hand-left", "hand-right"]
    + [f"prop-{n}" for n in ["snowman", "wood", "jar", "bench", "bike", "plum",
       "reeds", "sled", "oranges", "clothes", "lantern", "stall", "fence", "sign"]]
    + [f"tree-{i}" for i in range(3)]
    + [f"npc-{s}{i}" for s in "ab" for i in range(3)]
    + [f"item-{i}" for i in range(12)]
    + [f"in-{n}" for n in
       ["wang", "er", "zhao", "liu", "li", "sun", "zhou", "family0", "family1"]]
)
data = {}
for name in names:
    raw = (assets / f"{name}.webp").read_bytes()
    data[name] = "data:image/webp;base64," + base64.b64encode(raw).decode()
out = base / "dist" / "real-assets.js"
out.write_text("window.REAL_ASSETS=" + json.dumps(data) + ";\n")
print(out.name, out.stat().st_size, "assets", len(data))
