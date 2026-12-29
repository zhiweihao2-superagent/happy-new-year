"""blender -b -t 2 -P scripts/sculpt_street.py"""
from pathlib import Path
exec(Path('scripts/blender_mesh.py').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(49)
parts={};mats={};pivots={}
def begin(name,p):
    global group
    group=name;parts[name]=[];pivots[name]=p
def box(x,y,z,w,h,d,c,b=0):
    # Build small square timbers without invoking the operator stack.
    verts=[pt(x+i*w/2,y+j*h/2,z+k*d/2) for k in (-1,1) for j in (-1,1) for i in (-1,1)]
    me=bpy.data.meshes.new('Joinery')
    me.from_pydata(verts,[],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)])
    ob=bpy.data.objects.new('Joinery',me);bpy.context.collection.objects.link(ob)
    if b:
        bpy.context.view_layer.objects.active=ob
        m=ob.modifiers.new('Worn corners','BEVEL');m.width=b;m.segments=2
        bpy.ops.object.modifier_apply(modifier=m.name)
    add(ob,c)
def path(points,r,c,n=6):
    for a,b in zip(points,points[1:]):rod(a,b,r,r,c,n)
def turned(x,z,rows,c,n=12):
    rings('Turned',[lambda a,y=y,r=r:(x+r*sin(a),y,z+r*cos(a)) for y,r in rows],n,c)
oak='67361e';dark='391e19';cedar='935028';brass='d2994e';red='ae231a';snow='d9e4ed'
begin('porch',(0,0,0))
for s in [-1,1]:
    # Recessed casements match the printed winter window lights.
    x=s*2.17
    for i in [-1,1]:
        box(x+i*.51,1.66,.026,.063,1.36,.082,dark)
        box(x+i*.47,1.66,.051,.016,1.29,.045,cedar)
    box(x,1.66,.034,.046,1.31,.078,oak)
    for y in [1.025,1.385,1.89,2.295]:
        box(x,y,.049,1.07,.047,.063,oak)
    box(x,2.34,.05,1.24,.075,.175,dark)
    box(x,.901,.083,1.46,.11,.236,'645451',.014)
    box(x,.983,.09,1.44,.084,.25,snow,.033)
    for i in range(5):
        box(x-.55+.27*i,.953,.193,.15,.075,.046,snow,.019)
    box(s*.543,1.28,.021,.075,2.07,.09,dark)
    box(s*.487,1.28,.042,.024,2.02,.061,oak)
    box(s*.084,1.293,.065,.079,.154,.033,'281e1a')
    rod((s*.084,1.31,.078),(s*.084,1.31,.127),.028,.025,brass)
    path([(s*.084+.057*sin(a*pi/7),1.25+.057*cos(a*pi/7),.116) for a in range(15)],.008,'b28651')
box(0,2.312,.038,1.16,.094,.134,dark)
box(0,.213,.12,1.16,.07,.32,'665356')
box(0,2.793,.197,6.5,.093,.468,'3a241e')
for i in range(-11,12):
    x=i*.283
    box(x,2.86,.249,.127,.143,.506,oak)
    box(x,2.862,.509,.099,.103,.016,'b27543')
    rod((x,2.925,.362),(x,2.821,.579),.069,.078,'35303a',10)
    rod((x,2.824,.578),(x,2.82,.586),.05,.05,'55494a',10)
begin('awning',(0,0,3))
box(0,2.505,.481,3.41,.565,.157,dark,.04)
for s in [-1,1]:
    box(1.52*s,2.5,.24,.064,.28,.48,oak)
    box(1.61*s,2.496,.563,.054,.49,.028,brass)
    box(1.52*s,1.58,.406,.054,1.82,.072,'753a22')
    rod((1.52*s,1.71,.43),(1.52*s,2.12,.871),.03,.03,'362422')
for i in range(-8,9):
    c=red if i%2==0 else 'e9bf82'
    x=i*.197
    path([(x,2.21,.062),(x,2.09,.914)],.112,c,12)
    box(x,2.04,.923,.198,.161,.046,c)
    ball((x,1.965,.923),(.099,.062,.024),c,8)
box(0,.575,.388,3.23,1.063,.633,'733a24',.024)
box(0,1.129,.403,3.39,.073,.778,'ad6836',.014)
for i in [-1,0,1]:
    box(i*1.042,.672,.715,.965,.63,.037,dark)
    box(i*1.042,.672,.742,.909,.581,.022,'97372a')
    box(i*1.042,.672,.761,.851,.519,.021,'74251f')
begin('meter',(0,0,5))
# Fuse box, ceramic insulators, old conduit and door chain.
box(0,0,0,.228,.321,.138,'586161',.017)
box(0,.03,.073,.164,.116,.028,'283537',.009)
box(0,.04,.09,.127,.038,.012,'ccb895')
for i in range(-2,3):box(.021*i,.04,.099,.009,.022,.008,'302528')
for s in [-1,1]:
    rod((.065*s,.16,0),(.065*s,.232,0),.021,.021,'ece2c0')
    path([(.065*s,.21,0),(.064*s,.444,.006),(.03*s,.61,.008)],.012,'261f1b')
for i in range(4):box(0,-.053-i*.021,.073,.13,.007,.009,'292329')
begin('crt',(0,0,7))
case='c1b89b';trim='8d826a';black='191d27'
box(0,.059,-.03,.59,.115,.54,trim,.041)
box(0,.163,-.04,.368,.176,.382,'716e63',.04)
box(0,.575,-.245,.873,.782,.648,case,.077)
box(0,.602,.094,1.078,.902,.38,'d1c7a9',.055)
box(0,.634,.282,.977,.752,.059,trim,.029)
box(0,.634,.31,.939,.714,.037,'242729',.017)
for i in range(7):
    box(-.37+i*.035,.204,.286,.017,.033,.015,'6e6957')
for i in range(4):
    box(.056+i*.063,.202,.293,.049,.023,.018,trim,.005)
box(.405,.208,.292,.076,.048,.025,case,.008)
box(.327,.201,.296,.022,.016,.016,'7eff88')
for s in [-1,1]:
    for j in range(9):
        box(s*.439,.482+.029*j,-.342,.012,.012,.317,'62584a')
# Separate keys, offset rows and a coiled mouse lead.
box(0,.042,.637,1.063,.065,.385,'adab98',.017)
box(0,.076,.637,1.006,.012,.339,'393638')
for j in range(2):box(.405+.055*j,.086,.465,.031,.011,.011,'93c840')
for j in range(5):
    for i in range(15):
        if j==4 and 4<=i<=9:continue
        x=(i-7)*.066+(.009*(j%2) if i<11 else .009)
        box(x,.098,.507+j*.065,.058,.028,.054,'e2dcc5' if 0<i<11 and j else '96948c',.004)
box(-.033,.098,.767,.392,.027,.055,case)
box(.731,.014,.605,.32,.018,.404,'343955')
ball((.727,.068,.595),(.078,.059,.125),'d7caaa',14)
path([(.727,.08,.496),(.702,.044,.385),(.573,.02,.315),(.568,.026,-.243)],.008,'a59676')
box(.728,.117,.561,.005,.006,.105,'716b61')
ball((.728,.124,.565),(.009,.009,.021),'625748',8)
# Late-1990s desktop, worn plastic perimeter and recessed drive bays.
begin('tower',(2,0,7))
box(0,.55,0,.457,1.1,.672,'ada891',.027)
box(0,.551,.325,.446,1.077,.057,'cfc6ad',.019)
for j in range(3):
    y=.987-j*.111
    box(0,y,.355,.389,.103,.017,'605b51')
    box(0,y,.365,.374,.094,.019,'bfb699',.006)
    if j==0:
        box(0,y+.008,.377,.33,.046,.012,'847f70')
        box(0,y+.008,.384,.322,.039,.006,'c7c0ac')
        box(.141,y-.031,.379,.042,.014,.009,'484641')
        box(-.119,y-.03,.379,.023,.008,.009,'a8e94a')
box(0,.63,.357,.294,.088,.018,'9c9888')
box(0,.641,.372,.241,.019,.009,'241f1b')
box(.096,.605,.372,.052,.016,.013,'544e3e')
for j in range(2):
    for k in range(6):
        box(-.092+j*.184,.078+.021*k,.357,.162,.009,.012,'504940')
for x,y,r in [(-.115,.443,.051),(.016,.443,.022)]:
    rod((x,y,.356),(x,y,.369),r,r,'554f46',20)
    rod((x,y,.369),(x,y,.375),r*.78,r*.78,'969d94',20)
for k in range(2):
    box(.118,.421+k*.038,.363,.043,.015,.012,['b23c15','80dd48'][k])
# Padded headset resting on the crown of the tower.
begin('phones',(2,0,7))
def arc(r,z):
    return [(.186+r*cos(i*pi/18),.924+r*sin(i*pi/18),z) for i in range(19)]
for z in [.394,.445]:path(arc(.208,z),.012,'22232b')
path(arc(.196,.421)[4:15],.031,'292834',9)
for s in [-1,1]:
    x=.186+s*.206
    rod((x,.928,.418),(x,.792,.418),.013,.014,'918e85')
    ball((x,.766,.424),(.057,.112,.092),'181823',14)
    ball((x-s*.048,.759,.424),(.041,.103,.088),'383440',14)
    ball((x,.774,.507),(.036,.068,.016),'69646b')
    ball((x,.774,.521),(.029,.051,.009),'782626')
begin('mandarins',(-.6,0,9))
for i,(x,y,z) in enumerate([(-.112,.596,0),(.069,.596,.065),(.041,.6,-.115),(0,.732,-.009)]):
    ball((x,y,z),(.113,.091,.109),['e97514','ec9419','d76518','fc8b12'][i],16,.038)
    rod((x,y+.081,z),(x+.008,y+.099,z),.015,.006,'58462a')
    leaf=ball((x+.042,y+.094,z),(.061,.013,.032),'5c7724',10)
    leaf.rotation_euler.y=-.28
begin('soda',(-2,0,9))
turned(0,0,[(0,0),(.005,.061),(.021,.069),(.05,.067),(.067,.064),(.089,.068),(.236,.068),(.249,.067),(.257,.069),(.27,.061),(.299,.038),(.316,.03),(.394,.026),(.407,.032),(.423,.031),(.424,0)],'17503e',20)
for y,r in [(.022,.07),(.253,.07),(.392,.029)]:
    turned(0,0,[(y,r),(y+.006,r)],'4b8261',20)
turned(0,0,[(.411,.036),(.43,.034),(.43,0)],'ebb64f',16)
for i in range(12):
    a=i*pi/6
    rod((.035*sin(a),.411,.035*cos(a)),(.034*sin(a),.429,.034*cos(a)),.002,.002,'906233',5)
begin('stock',(-2,0,7))
# Packed soft drinks and striped biscuit tins.
for j in range(5):
    x=.175*(j-2)
    c=['713316','216454','974222','236451','683226'][j]
    turned(x,0,[(0,.068),(.019,.078),(.24,.076),(.28,.055),(.307,.031),(.396,.03),(.396,0)],c)
    turned(x,0,[(.094,.079),(.213,.079)],'c32c20' if j%2==0 else 'f1b637')
    for y in [.1,.19]:turned(x,0,[(y,.08),(y+.011,.08)],'ffe6aa')
    turned(x,0,[(.368,.04),(.401,.04),(.401,0)],brass)
begin('tins',(-2,1,7))
for j in range(4):
    x=(j-1.5)*.218
    turned(x,0,[(0,.094),(.332,.094),(.336,0)],['ad3420','236865','b26a21','993239'][j],16)
    for y in [.013,.274,.314]:turned(x,0,[(y,.097),(y+.022,.097),(y+.022,.086)],brass,16)
    ball((x,.162,.09),(.064,.073,.009),'ffdf9f',8)
begin('scale',(0,0,9))
box(0,.053,0,.529,.1,.389,'326b63',.019)
box(0,.249,0,.424,.371,.282,'367a69',.04)
for side in [-1,1]:
    for y in [.018,.086,.391]:
        box(.206*side,y,0,.025,.012,.233,'245748')
    rod((.202*side,.058,.128),(.202*side,.058,.204),.011,.011,'d0aa77')
rod((0,.26,.138),(0,.26,.189),.194,.194,'b58d4d',30)
rod((0,.26,.19),(0,.26,.2),.172,.172,'ede0bb',30)
for k in range(26):
    a=k*pi/13
    rod((.131*sin(a),.26+.131*cos(a),.201),(.158*sin(a),.26+.158*cos(a),.201),.004,.004,'342b21',5)
rod((0,.26,.21),(-.054,.391,.21),.011,.004,red)
rod((0,.43,0),(0,.502,0),.068,.068,'83847e')
turned(0,0,[(.49,.02),(.49,.207),(.574,.353),(.584,.351),(.505,.204),(.505,0)],'b3ae97',28)
out=export(parts,pivots)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path('art-source/street.blend').resolve()),compress=True)
Path('dist/street.js').write_text('Object.assign(window.WINTER_PROPS,'+json.dumps(out)+');\n')
