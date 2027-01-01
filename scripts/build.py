"""Assemble the two delivery targets without packaging preview storage into the mini tool."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import subprocess, shutil, json
base = Path(__file__).resolve().parents[1]
src = base / 'dist'
out = base / 'release'
out.mkdir(exist_ok=True)
subprocess.run(['node',str(base/'.codex/skills/minitool-zip-builder/scripts/audit_artifact.mjs'),str(src)], check=True)
# Transpile classic scripts independently, preserving their shared browser globals.
mini=out/'minitool'
if mini.exists(): shutil.rmtree(mini)
shutil.copytree(src,mini)
# Xiaohongshu rejects .txt even for third-party license notices.
for name in ("THREE-LICENSE.txt", "assets/OFL.txt"):
    notice = mini / name
    notice.with_suffix(".json").write_text(json.dumps({"license": notice.read_text()}, ensure_ascii=False))
    notice.unlink()
esbuild=base/'node_modules/.bin/esbuild'
if not esbuild.exists(): raise SystemExit('Run npm ci before building the mini tool')
subprocess.run([str(esbuild),*[str(f) for f in src.glob('*.js') if f.name!='three.min.js'],
                '--target=chrome61,es2017','--charset=utf8','--legal-comments=inline',
                '--log-level=error','--outdir='+str(mini)],check=True)
subprocess.run(['node',str(base/'.codex/skills/minitool-zip-builder/scripts/audit_artifact.mjs'),str(mini)],check=True)
with ZipFile(out/'new-year-v1.zip','w',ZIP_DEFLATED) as bundle:
    for f in sorted(mini.rglob('*')):
        if f.is_file():
            bundle.write(f,f.relative_to(mini))
with ZipFile(out/'new-year-v1.zip') as bundle:
    assert not bundle.testzip() and 'index.html' in bundle.namelist()
size = (out/'new-year-v1.zip').stat().st_size / 1024**2
print(f'ZIP {size:.2f} MiB / 10 MiB, remaining {10-size:.2f} MiB')
subprocess.run(['node',str(base/'.codex/skills/minitool-zip-builder/scripts/audit_artifact.mjs'),str(out/'new-year-v1.zip')], check=True)
site = out / 'pages'
shutil.copytree(src,site,dirs_exist_ok=True)
shutil.copyfile(base/'scripts/preview-store.js',site/'preview-store.js')
entry = site/'index.html'
entry.write_text(entry.read_text().replace('<script defer src="game.js','<script defer src="preview-store.js?v=58"></script><script defer src="game.js'))
(site/'.nojekyll').touch()
# Keep the character viewer independent of the mini tool and its asset cache.
viewer = (base/'npc-preview.html').read_text()
for name in ('dist/three.min.js', 'dist/liu.js', 'dist/liu-body.js', 'dist/neighbors.js', 'dist/models.js'):
    source = (base/name).read_text().replace('</script>', r'<\/script>')
    viewer = viewer.replace(f'<script src="{name}"></script>', f'<script>{source}</script>')
(site/'villagers.html').write_text(viewer)
shutil.copyfile(base/'scripts/fireworks.html',site/'fireworks.html')
shutil.copyfile(base/'scripts/phone.html',site/'phone.html')
