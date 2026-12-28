"""blender -b -t 2 -P scripts/sculpt_props.py. Coordinates match Three.js item space."""
from pathlib import Path
exec(Path('scripts/blender_mesh.py').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(48)
parts={};mats={};pivots={}
def begin(name,loc):
    global group
    group=name;parts[group]=[];pivots[group]=loc
def stroke(points,r,c,n=6):
    for a,b in zip(points,points[1:]):rod(a,b,r,r,c,n)
def lathe(rows,c,x=0,z=0,n=32):
    rings('turned',[lambda a,y=y,r=r:(x+r*sin(a),y,z+r*cos(a)) for y,r in rows],n,c)
def binding(x,y,z,r,h,c,n=24):
    lathe([(y-h,r*.97),(y-h*.7,r),(y+h*.7,r),(y+h,r*.97),(y+h,r*.93),(y-h,r*.93),(y-h,r*.97)],c,x,z,n)
def board(p,d,c,b=.01):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pt(*p))
    o=bpy.context.object;o.dimensions=(d[0],d[2],d[1])
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    bevel=o.modifiers.new('Rounded edge','BEVEL');bevel.width=b;bevel.segments=2
    bpy.ops.object.modifier_apply(modifier=bevel.name)
    add(o,c)
    for f in o.data.polygons:f.use_smooth=False
    return o
gold='edb649';light='ffde89';red='b01d1c';black='231522'
# Closed cross sections in grip coordinates. UVs project the existing wool into the palm.
for left in (False,True):
    begin('left' if left else 'right',(-1.6 if left else 1.6,2,0))
    w,h=(205,299) if left else (252,237)
    image=bpy.data.images.load(str(Path('dist/assets/wool-'+('left' if left else 'right')+'.webp').resolve()))
    image.pack()
    W,H=image.size;px=image.pixels[:]
    x0,y0=(-.89*w,-.69*h) if left else (-.2*w,-.8*h)
    def palm(v):
        y=y0+h*v
        row=int(v*(H-1))
        xs=[x for x in range(W) if px[(row*W+x)*4+3]>.27]
        if not xs:return
        lo=x0+w*min(xs)/W-4;hi=x0+w*max(xs)/W+4
        def section(a):
            x=lo+(hi-lo)*(.5+.5*sin(a))
            # Rolled fingertips, recessed seams and a fuller padded cuff.
            curl=math.exp(-((x-(8 if left else -22))/39)**2)
            depth=min(1,(hi-lo)/76)*(31+curl*4*cos((y+8)*.23)+9*min(1,max(0,(-y-55)/40)))
            return x/100,y/100,(-34+cos(a)*depth)/100
        return section
    rings('Grip',list(filter(None,[palm(i/80) for i in range(81)])),32,'d6c4a8')
    ob=parts[group][0];me=ob.data;uv=me.uv_layers.new()
    for l in me.loops:
        x,z,y=me.vertices[l.vertex_index].co
        uv.data[l.index].uv=((x*100-x0)/w,(y*100-y0)/h)
    material=ob.data.materials[0].copy();ob.data.materials[0]=material
    material.use_nodes=True;nodes=material.node_tree.nodes
    tex=nodes.new('ShaderNodeTexImage');tex.image=image
    shader=nodes.get('Principled BSDF')
    for col in ('Color','Alpha'):
        material.node_tree.links.new(tex.outputs[col],shader.inputs['Base Color' if col=='Color' else col])
    if not left:
        begin('thumb',(1.6,2,0))
        rows=[(-34,20,1),(-30,21,9),(-23,22,13),(-8,19,15),(7,14,15),(21,7,16),(36,-1,18),(50,-13,16),(58,-20,1)]
        rings('Bent thumb',[lambda a,x=x,y=y,r=r:(x/100,(y+r*sin(a))/100,(38-.013*(x+8)**2+r*cos(a))/100) for x,y,r in rows],18,'d6c4a8')
        ob=parts[group][0];me=ob.data;uv=me.uv_layers.new()
        for l in me.loops:
            x,z,y=me.vertices[l.vertex_index].co
            uv.data[l.index].uv=((x*100-x0)/w,(y*100-y0)/h)
        ob.data.materials[0]=material
# Crimped tissue with offset folds, neck and twisted tips.
begin('snap',(-3,0,0))
def fold(y,r):
    def row(a):
        d=r*(1+.067*sin(9*a+y*7)+.03*cos(5*a-y*13))
        return d*sin(a)+.026*sin(y*10),y+.014*sin(a*5)*r/.22,d*cos(a)
    return row
rings('Paper',[fold(y,r) for y,r in [(0,0),(.026,.12),(.095,.2),(.24,.235),(.32,.21),(.406,.126),(.45,.072),(.51,.084),(.57,.13),(.63,.157)]],48,'f8dbb0')
for y in [.437,.464]:binding(-.025,y,0,.097,.015,red)
for j in range(5):
    a=2*pi*j/5
    rod((-.02,.48,0),(.127*sin(a),.64+.045*cos(2*a),.127*cos(a)),.047,.023,'ffeac6')
begin('spark',(-2,0,0))
lathe([(0,.012),(.018,.021),(.225,.019),(.24,.013),(.31,.011)],red,n=12)
for y in [.03,.206,.226]:binding(0,y,0,.022,.006,gold,12)
# Decorative fittings on the printed paper bodies.
begin('bee',(-1,0,0))
for s in [-1,1]:
    for j in range(3):
        stroke([(-.11,.68,s*.10),(.03,.67,s*(.102+j*.041)),(.226,.591,s*.17)],.006,'ca8733')
    ball((-.466,.444,s*.112),(.014,.017,.015),light,8)
    ball((-.426,.355,s*.139),(.032,.017,.011),'da5b34',8)
begin('mouse',(0,0,0))
for s in [-1,1]:
    for i in range(3):
        stroke([(-.454,.279,s*.066),(-.427,.28+(i-1)*.05,s*.206),(-.45,.29+(i-1)*.088,s*.27)],.0045,'ffdaa9')
    ball((-.393,.374,s*.132),(.011,.014,.012),light,8)
    ball((-.195,.526,s*.187),(.044,.055,.012),'fcd5a4',10)
begin('rocket',(1,0,0))
for y,r in [(.36,.143),(.41,.143),(.838,.143),(.9,.15),(1.08,.05)]:binding(0,y,0,r,.009,gold)
ball((0,1.157,0),(.023,.026,.023),light)
begin('drum',(2,0,0))
for y in [.006,.128,.568,.686]:binding(0,y,0,.309,.009,gold)
for r in [.069,.221,.273]:binding(0,.698,0,r,.005,'dd8a39')
begin('chain',(3,0,0))
for s in [-1,1]:
    for j in range(2):
        stroke([(s*(.09+.092*sin(i*pi/6)),1.055+.06*cos(i*pi/6),.03*j) for i in range(13)],.013,red)
    for k in range(4):
        rod((s*.144,1,0),(s*(.125+.014*k),.84-.017*sin(k),0),.009,.006,'ed4224')
    ball((s*.144,1,0),(.031,.035,.031),gold,10)
begin('fountain',(4,0,0))
lathe([(0,.374),(.019,.382),(.052,.361),(.063,.342)],'183166')
for y in [.044,.112,.664,.735]:binding(0,y,0,.37*(1-y/.84),.008,gold)
binding(0,.895,0,.095,.01,light)
begin('fan',(5,0,0))
for i in range(-4,5):
    a=i*.256;x=.52*sin(a);z=.52*cos(a)-.52
    rod((x,.16,z),(x,.897,z),.008,.006,gold)
    ball((x,.893,z),(.019,.024,.019),light,8)
for s in [-1,0,1]:
    rod((0,.75,.18),(.04*s,.823,.18),.006,.004,gold)
    ball((s*.04,.823,.18),(.014,.016,.012),gold,8)
begin('gatling',(-3,0,2))
for x,z in [(0,0)]+[(.218*sin(i*pi/3),.218*cos(i*pi/3)) for i in range(6)]:
    lathe([(.826,.103),(.865,.105),(.877,.098),(.877,.076),(.852,.076)],'eead51',x,z,18)
    binding(x,.872,z,.095,.004,light,16)
for y in [.214,.228,.242,.256,.61,.705]:binding(0,y,0,.344,.007,red if y<.3 else gold)
for j in range(12):
    a=j*pi/6
    ball((.348*sin(a),.655,.348*cos(a)),(.012,.012,.012),light,8)
for hexagon in [False,True]:
    begin('fortune' if hexagon else 'spring',(-2+hexagon,0,2))
    y=.635 if hexagon else .62
    for x in (-.196,0,.196):
        for z in (-.196,0,.196):
            binding(x,y+.008,z,.077,.012,gold,16)
            rod((x,y,z),(x,y+.01,z),.069,.069,black,16)
    for h in [.024,.59]:
        if hexagon:binding(0,h,0,.427,.014,gold,6)
        else:
            for s in [-1,1]:
                board((s*.33,h,0),(.014,.023,.664),gold,.004)
                board((0,h,s*.33),(.664,.023,.014),gold,.004)
# Bowl and handles share the existing lid pivot.
begin('pan',(0,0,2))
lathe([(.019,0),(.019,.28),(.026,.307),(.06,.34),(.122,.38),(.196,.421),(.22,.441),(.232,.452),(.245,.44),(.23,.42),(.19,.397),(.112,.356),(.057,.299),(.049,.266),(.049,0)],'494950',n=52)
for y,r,c in [(.019,.282,'24262c'),(.035,.321,'76737a'),(.225,.445,'1e3d60'),(.24,.452,'909297')]:
    binding(0,y,0,r,.007,c,44)
for s in [-1,1]:
    stroke([(s*.386,.186,-.1),(s*.49,.211,-.112),(s*.52,.219,-.09),(s*.52,.219,.09),(s*.49,.211,.112),(s*.386,.186,.1)],.016,'898581',10)
    rod((s*.52,.219,-.083),(s*.52,.219,.083),.031,.031,'733616',14)
    for k in range(-3,4):
        rod((s*.52,.219,.022*k-.003),(s*.52,.219,.022*k+.003),.032,.032,'432518',14)
    for z in [-.1,.1]:
        ball((s*.396,.19,z),(.022,.023,.021),'a99780',10)
begin('brick',(1.5,0,2))
for j in range(3):
    for i in range(2):
        x=(i-.5)*.54;y=.099+j*.199
        board((x,y,0),(.535,.19,.66),random.choice(['a05238','a65b40','863f31','9a4935']),.022)
    if j<2:board((0,y+.099,0),(1.051,.022,.633),'85766c',.007)
begin('sled',(3,0,2))
for s in [-1,1]:
    x=.42*s
    path=[(x,.035,-.84),(x,.035,.57)]+[(x,.256-.22*cos(i*pi/14),.757+.22*sin(i*pi/14)) for i in range(10)]
    stroke(path,.031,'51545a',10)
    stroke([(x,.26,-.55),(x,.68,-.77),(x,1,-.95)],.034,red,12)
    for z in [-.55,.55]:
        board((x,.18,z),(.085,.3,.086),'814227')
        for h in [.12,.23]:ball((x+s*.043,h,z),(.012,.017,.017),'aca498',8)
    board((x,.27,0),(.085,.11,1.68),'914627')
rod((-.49,1,-.95),(.49,1,-.95),.046,.046,'71381b',18)
for s in [-1,1]:
    for j in range(8):
        x=s*(.16+.027*j)
        rod((x,1,-.95),(x+.024*s,1,-.95),.051,.051,'47211b',14)
for k in range(-5,6):
    board((0,.35,k*.148),(.99,.06,.14),'c7854a' if k%2 else 'e1ac69',.012)
    for s in [-1,1]:ball((s*.42,.38,k*.148),(.014,.006,.014),'382e29',8)
    for j in range(3):
        z=k*.148+random.uniform(-.05,.05)
        rod((-.36,.38,z),(.34,.38,z+.009),.0025,.001,'976035',5)
board((0,.414,-.28),(.89,.072,.61),'a91f23',.033)
for s in [-1,1]:
    for j in range(2):board((0,.451,-.28+s*(.22+j*.03)),(.84,.004,.011),gold,.001)
out=export(parts,pivots)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path('art-source/winter-props.blend').resolve()),compress=True)
Path('dist/props.js').write_text('window.WINTER_PROPS='+json.dumps(out)+';\n')
