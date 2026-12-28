"""Copy processed artwork into the offline package and write its URL manifest."""
import json
from pathlib import Path

base = Path(__file__).resolve().parents[1]
assets = base / "art-source" / "processed"
names = (
    ["facade", "ground", "river", "river-far", "far-south", "far-east", "far-west", "hand-left", "hand-right"]
    + [f"tree-{i}" for i in range(3)]
    + [f"in-{n}" for n in
       ["wang", "er", "zhao", "liu", "li", "sun", "zhou", "family0", "family1", "cafe"]]
)
data = {}
for name in names:
    target = base / "dist" / "assets" / f"{name}.webp"
    source = assets / target.name
    if source.exists():
        target.write_bytes(source.read_bytes())
    if not target.is_file():
        raise FileNotFoundError(target)
    data[name] = "assets/" + target.name
out = base / "dist" / "real-assets.js"
out.write_text("window.REAL_ASSETS=" + json.dumps(data) + ";\n")
print(out.name, out.stat().st_size, "assets", len(data))
