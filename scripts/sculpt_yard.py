"""blender -b -t 2 -P scripts/sculpt_yard.py"""
from pathlib import Path
exec(Path('scripts/blender_mesh.py').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(481)
parts={};mats={};pivots={}
def begin(name,p):
    global group
    group=name;parts[name]=[];pivots[name]=p
def curve(rows,c,n=16):
    rings('Form',[lambda a,y=y,r=r,d=d,x=x,z=z:(x+r*sin(a),y,z+d*cos(a)) for y,r,d,x,z in rows],n,c)
fur='b96930';tan='eaad62';cream='ffe5bb';black='231a1b';red='af1a1d'
begin('dog',(0,0,0))
ball((0,.398,0),(.203,.213,.393),fur,20,.028)
ball((0,.47,.205),(.192,.234,.205),fur,18)
ball((0,.441,.292),(.148,.202,.137),cream,16)
for s in (-1,1):
    ball((s*.105,.475,.314),(.076,.106,.085),cream).rotation_euler.y=-s*.38
curve([(.525,.196,.188,0,.233),(.539,.202,.195,0,.233),(.602,.195,.19,0,.235),(.609,.189,.184,0,.235)],red,26)
for y in [.535,.593]:
    curve([(y,.202,.197,0,.233),(y+.006,.202,.197,0,.233)],'f2aa42',24)
ball((0,.508,.434),(.042,.045,.029),'e3a33e')
ball((0,.5,.462),(.009,.009,.004),black,8)
begin('pup',(0,.66,.3))
curve([(-.116,.005,.01,0,.047),(-.097,.125,.133,0,.038),(-.04,.204,.186,0,.03),(.034,.224,.209,0,.02),(.103,.204,.198,0,.02),(.177,.163,.154,0,.008),(.227,.097,.109,0,.004),(.245,.001,.001,0,0)],fur,28)
for s in (-1,1):
    curve([(.115,.094,.08,s*.127,.01),(.186,.083,.063,s*.144,.009),(.277,.053,.04,s*.172,.008),(.344,.023,.022,s*.188,.011),(.352,.004,.004,s*.19,.013)],'8c4726')
    curve([(.161,.056,.025,s*.145,.057),(.213,.051,.023,s*.156,.055),(.31,.004,.005,s*.184,.039)],'d48268')
    ball((s*.097,-.005,.151),(.123,.074,.071),cream,14)
    ball((s*.092,.087,.202),(.033,.035,.021),'432419')
    ball((s*.091,.09,.216),(.024,.027,.015),black)
    ball((s*.082,.1,.23),(.008,.008,.005),'fffbee',8)
    ball((s*.104,.142,.166),(.039,.015,.024),tan).rotation_euler.y=-s*.17
    ball((s*.073,.012,.218),(.076,.059,.068),cream,16)
    for j in range(3):
        ball((s*(.055+.016*j),.012-.009*(j%2),.285-.001*j),(.004,.004,.004),'936343',6)
ball((0,-.028,.218),(.095,.068,.056),'4e201e')
ball((0,-.078,.26),(.042,.048,.023),'ed8383')
ball((0,.046,.226),(.083,.063,.063),cream,16)
ball((0,.059,.292),(.054,.036,.033),black,14)
ball((-.012,.076,.319),(.017,.006,.005),'ad9394',8)
begin('paw',(.116,.39,.211))
curve([(-.35,.048,.058,0,.008),(-.255,.045,.052,0,-.016),(-.177,.059,.065,0,-.009),(-.1,.073,.088,0,0),(0,.079,.099,0,0),(.069,.044,.061,0,0)],fur,12)
ball((0,-.334,.013),(.062,.052,.071),cream)
for j in [-1,0,1]:
    ball((j*.035,-.357,.063-.01*abs(j)),(.028,.03,.041),cream,8)
begin('curl',(0,.47,-.285))
def tuft(t,r):
    return lambda a:(-r*sin(a),.174-(.174+r*cos(a))*cos(t),-.066-(.183+r*cos(a))*sin(t))
for j,c in enumerate([fur,cream]):
    rings('Tail',[tuft(i*.21,.038+.041*sin(i*pi/21) if i<21 else .004) for i in (range(15) if j==0 else range(14,22))],14,c)
# Individually layered wing feathers and articulated neck.
for j,(base,light) in enumerate([('ebd7b6','fff4d8'),('ac5120','ea9839')]):
    begin('hen'+str(j),(1+j,0,0))
    ball((0,.263,0),(.171,.168,.264),base,16)
    for s in [-1,1]:
        for k in range(7):
            o=ball((s*(.133+.012*sin(k*.52)),.212+.022*k,.032-.024*k),(.04,.059,.125),light if k%3==0 else base,10)
            o.rotation_euler.x=-.28
        for k in range(3):
            o=ball((s*(.021+.029*k),.374,-.22),(.031,.154-.016*k,.045),'233b3b' if k%2 else '18262d',10)
            o.rotation_euler.x=.69;o.rotation_euler.y=s*.24
    begin('beak'+str(j),(1+j,.344,.125))
    curve([(-.101,.113,.125,0,-.014),(.018,.112,.108,0,.018),(.122,.086,.083,0,.058),(.212,.066,.068,0,.073)],light)
    ball((0,.18,.074),(.093,.102,.1),light,14)
    for i in range(5):
        ball((0,.272-.008*abs(i-2),.018+i*.029),(.022,.046-.008*abs(i-2),.023),red,8)
    for s in [-1,1]:
        ball((s*.069,.188,.138),(.022,.026,.016),'db7028',10)
        ball((s*.074,.19,.146),(.016,.017,.014),black,10)
        ball((s*.073,.197,.159),(.004,.004,.004),'ffffff',6)
    rod((0,.167,.154),(0,.156,.241),.037,.002,'f6a22e')
    ball((0,.121,.156),(.027,.043,.021),red)
begin('log',(0,0,1.1))
def bark(a,r):
    return r*(1+.045*sin(a*5)+.04*sin(a*8+.5))
for z in [-.475,.475]:
    for i,r in enumerate([.102,.078,.053,.029]):
        rod((0,0,z+math.copysign(i*.001,z)),(0,0,z+math.copysign((i+1)*.001,z)),r,r,['9e6441','ca9053','b67540','dfa263'][i],14)
    rod((0,.003,z),(.077,.05,z*1.008),.004,.001,'4a291c',5)
rings('Bark',[lambda a,z=z:(bark(a,.109)*sin(a),bark(a,.109)*cos(a),z) for z in [.475,-.475]],22,'65402b')
out=export(parts,pivots)
for s,z in [(-1,.211),(-1,-.22),(1,-.22)]:
    paw=bpy.data.objects["paw"].copy();paw.location=pt(.116*s,.39,z);bpy.context.collection.objects.link(paw)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path('art-source/yard.blend').resolve()),compress=True)
Path('dist/yard.js').write_text('Object.assign(window.WINTER_PROPS,'+json.dumps(out)+');\n')
