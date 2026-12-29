"""Zhou's smiling face and sheepskin hat. Local coordinates in millimetres."""
# The cheek volumes are part of the face mesh, including the folds around the nose.
def relief(x,y):
    a=abs(x)
    return (15*gauss(a-57,y+13,32,24)-6*gauss(a-42,y-22,23,13)+
            6*gauss(a-41,y-44,34,13)+11*gauss(x,y+51,50,20)+
            21*gauss(x,y+91,39,25)+15*gauss(x,y-9,14,39)+
            24*gauss(x,y+9,19,17)+9*gauss(a-16,y+14,10,9)-
            3*gauss(a-36+.42*(y+28),y+30,5,16))
def tint(key,name,x,y,z,c):
    u,v=abs(x*1000),y*1000
    if name==skin and z>.04:
        blush=.95*gauss(u-61,v+14,34,23)+.6*gauss(u,v+11,23,15)
        a=1-.23*gauss(0,v-73,1,22)-.13*gauss(0,v+111,1,15)-.09*gauss(u-42,v-28,28,10)
        return [min(.99,a*(c[0]+.10*blush)),a*(c[1]-.14*blush),a*(c[2]-.10*blush)]
    if key=='cap':
        k=random.uniform(.73,1.16)
        return [min(.99,j*k) for j in c[:3]]
    return c
def arc(points,r,color,offset=2):
    line([(x,y,depth(x,y)+offset) for x,y in points],r,color)
def band(name,rows,color):
    rings(name,[lambda a,y=y,w=w,d=d,z=z:(w*sin(a)/1000,y/1000,(z+d*cos(a))/1000)
          for y,w,d,z in rows],48,color)
group='face'
rings('Smiling cheeks',[face(y) for y in [-127,-121,-114,-107]+list(range(-100,78,3))+[85,100,121,138,141]],72,skin)
oval(0,38,-41,122,113,103,'302422',24)
for s in (-1,1):
    oval(s*111,-8,-2,16,28,19,skin)
    oval(s*111,31,9,17,54,49,'352322')
    oval(s*13,-16,depth(13,-16),4.6,2.4,2.5,'743526')
    # Tapered brows, lower eyelid and crow's feet.
    for j in range(4):
        arc([(s*x,y+j*2) for x,y in [(19,39),(29,44),(43,47),(56,46),(67,42),(73,37+j)]],2.0,'38241f',3+j*.35)
    stroke(s*43,6,16,-3,s,'b97151',1.3)
    for j in range(2):
        arc([(s*62,16-j*3),(s*69,17-j*6),(s*76,20-j*9)],1.1,'a45d45')
    arc([(s*x,y) for x,y in [(26,-16),(34,-23),(42,-32),(46,-43)]],1.3,'ac6246')
    group='eyes'
    x=43*s
    oval(x,17,depth(x,17),15,5.6,4,'ffe4bc',18).rotation_euler.z=s*.34
    oval(x-s*1,18,depth(x,18)+4.3,6,5.7,3,'261919',14)
    oval(x-2,20,depth(x,20)+7.5,1.9,1.8,1,'ffffff')
    stroke(x,15,18,7,-2*s,'43251e',2.6,4)
    group='blink'
    stroke(x,14,18,6,-s,'46241b',2.8,3)
    group='face'
    # Two swept halves with soft, greying tips.
    for j in range(5):
        arc([(s*x,y-j*2) for x,y in [(0,-23),(12,-23),(21,-25),(31,-28),(40,-33),(46,-37+j)]],
            4.4 if j<4 else 3,'35201b' if j!=4 else '523329',7+j*.42)
    for j in range(2):
        arc([(s*24,-28-3*j),(s*36,-32-j*3),(s*44,-32-j*2)],.68,'694635',12)
    oval(s*43,-43,depth(43,-43),2,3,1,'a45844')
# A recessed smile with a curved sliver of teeth and a rounded lower lip.
for j in range(8):
    arc([(x,-41-j*2+(4+j*2)*(x/34)**2) for x in range(-34,35,2)],2.2,'601e1d',3.5)
for j in range(3):
    arc([(x,-42-j*2+(4+j)*(x/32)**2) for x in range(-25,26,2)],1.6,'ffdfb2',6)
stroke(0,-47,26,-10,0,'b85d45',3,4)
stroke(0,-69,17,-2,0,'a76046',1.2,1)
group='cap'
band('Quilted crown',[(59,117,120,-11),(84,138,146,-12),(139,137,146,-13),(162,125,135,-14),(175,99,111,-13),(183,35,42,-12),(184,0,0,-11)],'342727')
for s in (-1,1):
    for j in range(2):
        line([(s*78,79,106+j*2),(s*77,144,104+j*2),(s*72,168,72),(s*58,178,9),(s*70,166,-97)],1.4,'77523a')
    ball((s*.121,.016,-.026),(.035,.091,.074),'4c3024',22,.06).rotation_euler.y=s*.27
    ball((s*.125,.004,.024),(.029,.078,.047),'795031',20,.054).rotation_euler.y=s*.28
    for i in range(12):
        a=i*pi/6
        oval(s*(125+21*cos(a)),69*sin(a)+4,39,9,12,10,random.choice(['704225','61381f','805333']),8)
# Broad turned-up fur panel, a flat front instead of a visor.
for j in range(3):
    stroke(0,55+j*4,39,-1,0,'b06b4a',.75,1.6)
for k in range(-12,13):
    u=k/12
    z=137-58*u*u
    h=47-9*u*u
    ball((.116*u,.111,.001*z),(.018,.001*h,.022),'594030',14,.07)
    for j in range(2):
        oval(116*u,110+h*random.uniform(-.82,.82),z+17,6,9,5,random.choice(['513928','72513a','654530']),8)
oval(0,110,160,7,7,3,'a17a4e')
