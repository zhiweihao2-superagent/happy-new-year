"""blender -b -t 2 -P scripts/sculpt_snow.py (run from repository root)."""
import bpy, math, random, base64, struct, json
from mathutils import Vector,noise
from math import sin,cos,pi
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(24)
snow='e5effb';red='c3262e';gold='ffb633';cream='fff0c2';coal='32232a'
parts={'body':[],'hat':[],'nose':[]}
group='body'
mats={}
exec(Path('scripts/blender_mesh.py').read_text())
for p,r in [((0,.46,0),(.61,.57,.58)),((-.015,1.13,0),(.45,.44,.43)),((0,1.676,0),(.337,.324,.326))]:
    ball(p,r,snow,32,.039)
for i in range(14):
    a=i*2.4
    ball((.47*sin(a),.031,.46*cos(a)),(.14,.07+random.random()*.06,.14),snow,10,.16)
for side in (-1,1):
    x=side*.112
    ball((x,1.727,.307),(.031,.041,.026),coal,14,.07)
    ball((x-.008,1.739,.331),(.008,.009,.005),'ffffff',8)
    cheek=ball((side*.19,1.655,.26),(.053,.024,.012),'f39b89')
    cheek.rotation_euler.z=side*.64
    path=[(.32,1.23,.02),(.55,1.32,.035),(.68,1.47+.045*side,.02),(.81,1.52+.06*side,0),(.95,1.64+.09*side,-.03)]
    path=[(side*x,y,z) for x,y,z in path]
    for j in range(4):rod(path[j],path[j+1],.038-j*.006,.033-j*.006,'68422d')
    for j,x,y in [(2,.66,1.67),(3,1.01,1.54),(1,.69,1.29)]:
        rod(path[j],(side*x,y+side*.05,.065),.019,.007,'593421')
    ball((side*.48,1.337,.04),(.11,.034,.05),snow,10,.15)
for i in range(-3,4):
    ball((.044*i,1.559+i*i*.0055,.306-i*i*.0019),(.014,.014,.014),coal,8,.12)
for y,z in [(1.29,.399),(1.135,.427),(.982,.402)]:
    ball((-.025,y,z),(.038,.038,.028),coal,12,.1)
def collar(y,r):
    return lambda a:(r*sin(a),y-.03*sin(a)+.013*cos(3*a),r*.96*cos(a))
rings('Wrapped scarf',[collar(y,r) for y,r in [(1.37,.29),(1.39,.37),(1.434,.39),(1.47,.371),(1.51,.38),(1.55,.35),(1.56,.28)]],36,red)
for y in [1.419,1.49]:
    rings('Gold piping',[collar(y,.39),collar(y+.01,.39)],36,gold)
def tail(t):
    return lambda a:(.21+.067*sin(t*3.8)+.084*sin(a),1.48-.54*t,.309+.092*sin(t*2.5)+.028*cos(a))
rings('Scarf tail',[tail(i/16) for i in range(16,-1,-1)],16,red)
for t in [.8,.9]:
    rings('Scarf stripe',[tail(t+.04),tail(t)],16,cream)
for i in range(8):
    x=.096+i*.02
    rod((x,.95,.365),(x-.017,.858+random.random()*.026,.354),.009,.007,red)
ball((.195,1.443,.322),(.096,.088,.07),'ac1828',14,.08)
group='hat'
def cap(y,r,rib=0):
    def row(a):
        rr=r+rib*cos(a*36)
        return rr*sin(a)-.26*max(0,y),y+.028*sin(a),rr*cos(a)
    return row
rings('Wool crown',[cap(y,r) for y,r in [(-.02,.31),(.095,.311),(.166,.29),(.225,.239),(.275,.16),(.31,.068),(.32,.001)]],40,red)
rings('Ribbed hem',[cap(y,r,.004) for y,r in [(-.052,.27),(-.045,.323),(-.021,.335),(.045,.334),(.063,.319),(.068,.303)]],72,'a41927')
for y in [-.02,.031]:
    rings('Hat trim',[cap(y,.34),cap(y+.011,.34)],48,gold)
for j in range(18):
    a=2*pi*j/18
    ball((.303*sin(a)-.03,.125+.028*sin(a),.303*cos(a)),(.021,.023,.021),cream,8)
ball((-.107,.354,0),(.106,.105,.106),cream,24,.18)
for j in range(14):
    a=j*2.4
    ball((-.107+.082*sin(a),.35+.046*sin(3*a),.082*cos(a)),(.035,.041,.033),cream,8,.24)
group='nose'
rod((0,0,-.089),(.014,-.02,.156),.064,.009,'ff7624',16)
for j in range(3):
    z=j*.041-.038
    rod((.003,-.004-j*.004,z),(.003,-.004-j*.004,z+.007),.055-j*.009,.054-j*.009,'ce4c15',16)
# Separate animation pivots. Join the meshes in Blender before exporting.
out=export(parts,{'hat':(0,1.85,0),'nose':(0,1.66,.36)})
Path('art-source').mkdir(exist_ok=True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path('art-source/snowman.blend').resolve()),compress=True)
Path('dist/snowmesh.js').write_text('window.SNOW_MESH='+json.dumps(out)+';\n')
