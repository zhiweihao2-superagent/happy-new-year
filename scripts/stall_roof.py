"""blender -b -P scripts/stall_roof.py (from the repository root)."""
import bpy,random,json
from pathlib import Path
from math import sin
random.seed(58)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.mesh.primitive_cube_add()
roof=bpy.context.object
roof.scale=(1.05,1.74,.067)
bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
for i in range(68):
    x=random.uniform(-1,.96) if i>=31 else -1
    y=random.uniform(-1.67,1.67) if i>=31 else -1.65+.11*i
    bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=9,location=(x,y,.026))
    bpy.context.object.scale=(random.uniform(.10,.23),random.uniform(.13,.29),random.uniform(.067,.134))
bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active=roof
bpy.ops.object.join()
roof.data.remesh_voxel_size=.029
bpy.ops.object.voxel_remesh()
for name,kind in [('soft','SMOOTH'),('reduce','DECIMATE'),('tris','TRIANGULATE')]:
    m=roof.modifiers.new(name,kind)
    if kind=='SMOOTH':m.iterations=6
    if kind=='DECIMATE':m.ratio=.054
    bpy.ops.object.modifier_apply(modifier=m.name)
verts=[]
for v in roof.data.vertices:
    x,y,h=v.co
    verts.extend(round(k*1000) for k in (x,h+.012*sin(y*11+x*4),-y))
indices=[i for f in roof.data.polygons for i in f.vertices]
Path("dist/stall-roof.js").write_text("window.STALL_ROOF="+json.dumps([verts,indices],separators=(',',':'))+";\n")
print(len(indices)//3,'triangles')
