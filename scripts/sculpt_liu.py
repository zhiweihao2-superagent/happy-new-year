"""blender -b -t 2 -P scripts/sculpt_liu.py"""
from pathlib import Path
exec(Path('scripts/blender_mesh.py').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(43)
parts={k:[] for k in ('face','eyes','blink','cap')}
mats={}
group='face'
skin='dfad8d';grey='a7a1a0';crease='b97760';ink='432823';frame='68402a'
width,jaw,chin,nose,resolution=104,.045,20,15,84
exec(Path('scripts/face_mesh.py').read_text())
oval(0,35,-42,109,112,99,'797784',24)
for s in (-1,1):
    oval(s*100,-12,-3,14,27,18,skin)
    oval(s*105,-10,10,7,16,7,'bd795f')
    oval(s*101,-34,6,4,5,4,'dfa959')
    oval(s*90,42,5,21,57,56,grey,20)
    for i in range(6):
        line([(s*(78+i*2),70,64-i*3),(s*(87+i*2),43,57-i*2),(s*(94+i*1.2),17,43-i*3),(s*99,2,29-i*2)],.95,'d9d6ce')
    x=s*39
    stroke(x,39,20,5,-2*s,'776464',2.7)
    stroke(x,40,16,5,-2*s,'b6a7a1',.8,3.5)
    stroke(x,9,16,-4,s,crease,.85)
    for j in range(2):stroke(s*62,19-j*4,5,0,s*(2-j*4),crease,.75)
    line([(s*u,v,depth(u,v)+1) for u,v in [(18,-19),(24,-24),(31,-33),(35,-46),(34,-52)]],.95,crease)
    oval(s*10,-16,depth(10,-16),3,1.65,1.6,'8b5144')
    group='eyes'
    oval(x,20,depth(x,20),14,6.8,4,'f8e7cc',16).rotation_euler.z=s*.36
    oval(x,20,depth(x,20)+4,5.8,6,2.8,'392222')
    oval(x-1.4,22,depth(x,20)+6.5,1.4,1.45,.85,'fff7e9',8)
    stroke(x,19,15,7,-s,ink,1.65,3)
    group='blink'
    stroke(x,18,15,3,-s,ink,1.9,2)
    group='face'
    line([(s*(40+33*cos(i*pi/20)),17+27*sin(i*pi/20),116-10*cos(i*pi/20)) for i in range(41)],2.1,frame)
    line([(s*73,18,109),(s*85,20,91),(s*104,10,0),(s*102,-4,-15)],1.85,frame)
    oval(s*74,18,109,3.2,3.6,3.2,'d4a557')
line([(-8,21,124),(0,24,125),(8,21,124)],2,frame)
stroke(0,-49,25,-7,1,'b76156',3)
stroke(0,-48,26,-6,1,'72392f',1.6,3.1)
stroke(0,-66,13,-2,0,'bd826c',.8)
group='cap'
def crown(y,w,rib=0):
    def row(a):
        r=w+rib*cos(a*36)
        return r*sin(a)/1000,(y+3*sin(a)-5*(1-cos(a)))/1000,(-14+r*1.08*cos(a))/1000
    return row
rings('Slouch knit',[crown(y,w,1.8) for y,w in [(81,116),(100,118),(119,110),(143,96),(163,70),(177,35),(182,1)]],108,'a51d35')
rings('Ribbing',[crown(y,w,2.1) for y,w in [(59,109),(61,122),(67,125),(96,124),(102,119),(103,112)]],108,'8e1832')
for y in (67,92):rings('Piping',[crown(y,126),crown(y+2.5,126)],64,'e6b576')
for i in range(24):
    a=i*pi/12
    line([(127*sin(a+t*.043),79+6*(1-abs(t))+3*sin(a)-5*(1-cos(a)),-14+137*cos(a+t*.043)) for t in [-1,0,1]],1.45,'f4cb90')
ball((0,.187,-.017),(.034,.033,.034),'ffe8c3',20,.16)
out=export(parts,{},tint)
bpy.data.objects['blink'].hide_set(True)
bpy.data.objects['blink'].hide_render=True
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path('art-source/liu.blend').resolve()),compress=True)
Path('dist/liu.js').write_text('window.LIU_MESH='+json.dumps(out)+';\n')
