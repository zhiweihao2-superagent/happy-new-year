"""Run blender -b -t 2 -P scripts/sculpt_liu_body.py after sculpt_liu.py."""
from pathlib import Path
exec(Path('scripts/blender_mesh.py').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(44)
mats={};parts={};pivots={}
wine='80233e';edge='411c34';rose='c86865';gold='dea25d';red='ad1c2a'
classic_collar=True
waist=shoulders=1
pants,boot,shadow,fastening,tails='342f42','30232c','8f1524','frog',2
exec(Path('scripts/coat_mesh.py').read_text())
out=export(parts,pivots)
# Include the separate face meshes in the editable full-length source.
with bpy.data.libraries.load(str(Path('art-source/liu.blend').resolve())) as (src,dst):
    dst.objects=src.objects
for obj in dst.objects:
    bpy.context.collection.objects.link(obj)
    obj.location=pt(0,1.518,.055);obj.scale=(1.13,)*3
    if obj.name=='blink':obj.hide_set(True);obj.hide_render=True
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path('art-source/liu-body.blend').resolve()),compress=True)
Path('dist/liu-body.js').write_text('window.LIU_BODY='+json.dumps(out)+';\n')
