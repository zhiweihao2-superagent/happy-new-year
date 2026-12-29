def begin(name,p=(0,0,0)):
    global group
    group=name;parts[name]=[];pivots[name]=p
def pipe(points,r,color):
    c=bpy.data.curves.new('binding','CURVE')
    c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=0
    path=c.splines.new('POLY');path.points.add(len(points)-1)
    for p,v in zip(path.points,points):p.co=(*pt(*v),1)
    o=bpy.data.objects.new('binding',c);bpy.context.collection.objects.link(o)
    m=bpy.data.meshes.new_from_object(o);bpy.data.objects.remove(o,do_unlink=True)
    o=bpy.data.objects.new('binding',m);bpy.context.collection.objects.link(o);add(o,color)
def section(y,w,d,z=0,x=0):
    return lambda a:(x+w*sin(a),y,z+d*cos(a))
def interp(rows,y):
    for a,b in zip(rows,rows[1:]):
        if y<=b[0]:
            f=max(0,(y-a[0])/(b[0]-a[0]))
            return [u+(v-u)*f for u,v in zip(a[1:],b[1:])]
    return rows[-1][1:]
# Slightly stooped shoulders, softly flared hip, individual padded courses.
profile=[(.635,.238,.164,0),(.654,.259,.189,.001),(.69,.264,.195,.001),(.80,.26,.198,.003),
 (.94,.242,.195,.013),(1.04,.234,.196,.022),(1.12,.23,.192,.026),(1.23,.226,.175,.021),
 (1.293,.214,.151,.011),(1.335,.185,.131,.01),(1.364,.147,.107,.021),(1.39,.085,.079,.033)]
profile=[(y,w*shoulders+(waist-shoulders)*w*max(0,min(1,(1.30-y)*2)),d*waist,z) for y,w,d,z in profile]
def coat(y,a):
    w,d,z=interp(profile,y)
    puff=.007*sin((y-.65)*pi/.103)**2
    fold=.0045*sin(9*a+y*3)*max(0,1-abs(y-.77)*3)
    return ((w+puff+fold)*sin(a),y+.007*cos(2*a+y*3),z+(d+puff+fold)*cos(a))
begin('coat')
rings('Cotton jacket',[lambda a,y=y:coat(y,a) for y in sorted([.635,1.39]+[.65+j*.02575 for j in range(29)])],40,wine)
begin('trim')
for h,r,c in [(.65,.01,edge),(.668,.003,rose)]:
    pipe([coat(h,j*pi/32) for j in range(65)],r,c)
def front(y,a,lift):
    x,v,z=coat(y,a)
    return x,v,z+lift
for off,r,c in [(0,.01,edge),(.045,.0028,rose)]:
    pipe([front(.65+k*.023,off+.08,.004) for k in range(32)],r,c)
for h in [.758,.892,1.025,1.158,1.29]:
    if fastening=='stud':
        ball(front(h,.08,.013),(.016,.016,.008),edge,10)
        ball(front(h,.08,.019),(.009,.009,.005),gold,8)
        continue
    for s in (-1,1):
        pipe([front(h+.009*sin(j*pi/7),.08+s*(.12-.117*cos(j*pi/7)),.011) for j in range(15)],.005,edge)
    if globals().get('shop',False):
        for side in [-1,1]:
            pipe([front(h,.08+side*i*.018,.018) for i in range(14)],.006,'d3a365')
            ball(front(h,.08+side*.245,.018),(.013,.009,.01),'b88950',10)
    ball(front(h,.08,.017),(.013,.012,.012),gold,10)
for s in (-1,1):
    for off,r,c in [(0,.012,edge),(.009,.0025,rose)]:
        pipe([front(.80+.009*j+off,s*(.43+.039*j),.007) for j in range(15)],r,c)
    for j in [0,14]:ball(front(.80+.009*j,s*(.43+.039*j),.017),(.006,.006,.006),gold,8)
# Soft double scarf, ends draped over the front with woven stripes.
begin('scarf')
for j in range(2):
    def loop(a,j=j):
        return (.119*sin(a),1.363+j*.052+.012*sin(a+j*2),.038+.108*cos(a))
    if classic_collar:
        pipe([loop(k*pi/32) for k in range(65)],.047,red if j else shadow)
    else:
        def wrap(a,b):
            x,y,z=loop(a)
            return x+.048*sin(a)*cos(b),y-.012+.042*sin(b),z+.048*cos(a)*cos(b)
        rings('Wool collar',[lambda a,b=k*pi/5:wrap(a,b) for k in range(11)],32,red if j else shadow)
for j in range(tails):
    def tail(t,a):
        y=1.412-t*(.329 if not j else .213)
        x=-.093+.089*j-.039*t+.012*sin(5*t)
        z=interp(profile,y)[1]+(.077 if globals().get("shop",False) else .046)-.009*t
        return x+.055*sin(a),y,z+.019*cos(a)
    rings('Folded wool',[lambda a,t=k/16:tail(t,a) for k in range(16,-1,-1)],14,red)
    for t in (.83,.9):
        rings('Stripe',[lambda a,t=t:tail(t+.021,a),lambda a,t=t:tail(t,a)],14,'ffb071')
    x,y,z=tail(1,0)
    for k in range(-4,5):rod((x+.011*k,y+.005,z-.016),(x+.012*k-.004,y-.028-random.random()*.01,z-.01),.004,.003,shadow,6)
if not tails:
    for h in (1.28,1.31):
        pipe([front(h,i*.038,.008) for i in range(-15,16)],.006,rose)
for side,tag in [(-1,'L'),(1,'R')]:
    bend=.085 if side>0 else .06
    begin('arm'+tag,(side*.178,1.3,.017))
    arm=[(-.575,.055),(-.556,.062),(-.528,.062),(-.51,.072),(-.46,.074),(-.383,.076),(-.325,.074),(-.30,.083),(-.266,.078),(-.16,.086),(-.065,.091),(-.01,.086),(.029,.077),(.06,.054),(.076,.028),(.079,.001)]
    def sleeve(y,a):
        t=max(0,-y/.575);r=interp(arm,y)[0]+.004*sin(t*7*pi)**2
        return side*(.011+.02*sin(t*2.6))+r*sin(a),y+.005*cos(a)*sin(t*pi),bend*t*t+r*.965*cos(a)
    rings('Padded sleeve',[lambda a,y=y:sleeve(y,a) for y in sorted([r[0] for r in arm]+[-.56+.023*k for k in range(23)])],22,wine)
    begin('mitten'+tag,(side*.198,.722,.017+bend))
    for y,r,c in [(0,.058,edge),(.018,.06,rose),(.028,.063,edge)]:
        rod((0,y-.005,0),(0,y+.006,0),r,r,c,20)
    if fastening=='stud':
        for y in (.055,.078):
            pipe([(.024*side+.075*sin(a*pi/12),y,.075*cos(a*pi/12)) for a in range(25)],.005,rose)
    ball((0,-.049,0),(.046,.069,.04),red,14)
    ball((-side*.033,-.04,.023),(.019,.039,.019),red).rotation_euler.y=side*.52
    begin('leg'+tag,(side*.102,.78,0))
    fwd=.03 if side>0 else -.014
    leg=[(.07,.07),(.136,.075),(.166,.089),(.188,.08),(.226,.086),(.30,.085),(.37,.088),(.412,.081),(.443,.092),(.48,.089),(.55,.096),(.64,.101),(.75,.101),(.8,.095)]
    rings('Padded trousers',[section(y-.78,r,r*1.05,fwd+.019*sin(6*y-1)) for y,r in leg],20,pants)
    for y,r in [(.143,.08),(.16,.087)]:
        rod((0,y-.786,fwd),(0,y-.774,fwd),r,r,'211f31',20)
    for col,rows in [('17141d',[(0,.067,.129),(.012,.076,.143),(.03,.075,.139)]),(boot,[(.026,.074,.137),(.048,.073,.135),(.067,.065,.12),(.085,.062,.093),(.11,.066,.073),(.15,.072,.075)])]:
        rings('Cloth boot',[section(y-.78,w,d,fwd+.056*max(0,1-(y-.04)*14)) for y,w,d in rows],24,col)
    pipe([section(-.751,.075,.14,fwd+.065)(j*pi/20) for j in range(41)],.0028,'af8066')
    rod((0,-.78,fwd+.08),(0,-.776,fwd+.08),.066,.066,'17141d')
