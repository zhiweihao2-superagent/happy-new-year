from pathlib import Path
import shutil,subprocess,zipfile,json
root=Path(__file__).resolve().parents[1]
out=root/'release/pot'
if out.exists():shutil.rmtree(out)
shutil.copytree(root/'challenge',out)
props=json.loads((root/"dist/props.js").read_text().split("=",1)[1].strip().rstrip(";"))
(out/"gun.js").write_text("window.WINTER_PROPS="+json.dumps({"gatling":props["gatling"]})+";")
for f in ['three.min.js','models.js','minitool.js','assets/intro-night.webp','assets/ground.webp']:
    shutil.copy(root/'dist'/f,out)
(out/'license.json').write_text(json.dumps({'license':(root/'dist/THREE-LICENSE.txt').read_text()}))
subprocess.run([root/'node_modules/.bin/esbuild',out/'pot.js',out/'models.js',out/'minitool.js','--allow-overwrite','--outdir='+str(out),'--target=chrome61,es2017','--charset=utf8'],check=True)
audit=['node',root/'.codex/skills/minitool-zip-builder/scripts/audit_artifact.mjs']
subprocess.run(audit+[out],check=True)
target=out.with_suffix('.zip')
with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED) as z:
    for p in sorted(out.iterdir()):z.write(p,p.name)
subprocess.run(audit+[target],check=True)
