# Measurements in millimetres around the head pivot.
def oval(x,y,z,w,h,d,col,n=12):
    return ball((x/1000,y/1000,z/1000),(w/1000,h/1000,d/1000),col,n)
def line(points,r,col,sides=6):
    curve=bpy.data.curves.new('stroke','CURVE')
    curve.dimensions='3D';curve.bevel_depth=r/1000;curve.bevel_resolution=0
    spline=curve.splines.new('POLY');spline.points.add(len(points)-1)
    for p,q in zip(spline.points,points):p.co=(*pt(*(v/1000 for v in q)),1)
    ob=bpy.data.objects.new('trim',curve);bpy.context.collection.objects.link(ob)
    mesh=bpy.data.meshes.new_from_object(ob)
    bpy.data.objects.remove(ob,do_unlink=True)
    ob=bpy.data.objects.new('trim',mesh);bpy.context.collection.objects.link(ob)
    add(ob,col)
def gauss(x,y,w,h):return math.exp(-((x/w)**2+(y/h)**2))
def profile(y):
    k=math.sqrt(max(.00001,1-((y-7)/134)**2))
    return width*k*(1+jaw*gauss(0,y+46,1,32 if jaw!=.045 else 27)),110*k
def relief(x,y):
    a=abs(x)
    return (9*gauss(a-52,y+23,32,26)-5*gauss(a-40,y-22,24,13)+
            4*gauss(a-40,y-42,31,9)+12*gauss(x,y+58,43,22)+
            chin*gauss(x,y+95,39,22)+10*gauss(x,y-7,12,33)+
            nose*gauss(x,y+10,16,16)+5*gauss(a-12,y+14,9,9))
def depth(x,y):
    w,d=profile(y)
    return d*math.sqrt(max(0,1-(x/w)**2))+relief(x,y)
def face(y):
    def row(a):
        w,d=profile(y);x=w*sin(a)
        z=d*cos(a)+(relief(x,y) if cos(a)>0 else 0)
        return x*.001,y*.001,z*.001
    return row
if not globals().get('shop',False):rings('Cheeks and chin',[face(y) for y in [-127,-123,-117,-108,-100]+list(range(-94,63,4))+[70,85,105,122,136,141]],resolution,skin)
def stroke(x,y,w,bend,slope,col,r,lift=1.1):
    path=[]
    for j in range(-6,7):
        t=j/6;u=x+t*w;v=y+bend*(1-t*t)+slope*t
        path.append((u,v,depth(u,v)+lift))
    line(path,r,col)
def tint(key,name,x,y,z,c):
    if name!=skin or z<.044:return c
    b=gauss(abs(x*1000)-53,y*1000+21,27,20)
    a=1-.15*gauss(0,y*1000-61,1,9)-.13*gauss(0,y*1000+110,1,22)
    return [a*(c[0]+b*.07),a*(c[1]-.115*b),a*(c[2]-.08*b)]
