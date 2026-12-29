"""blender -b -t 2 -P scripts/sculpt_neighbors.py"""
from pathlib import Path
exec(Path('scripts/blender_mesh.py').read_text())
cast={}
classic_collar=False
# face width, jaw fullness, chin and nose relief, shoulder and waist, head scale
for role,shape,colors in [
 ('a1',(114,.039,21,24,1.18,1.24,1.22),'d99a72 224943 172f31 e4b571 972418 641c1b 292d40 362217'),
 ('a2',(109,.083,12,9,.91,.91,1.31),'efb591 d95522 802511 ffd576 246858 164637 303b58 6d301e'),
 ('b0',(99,.012,17,13,.98,1.01,1.11),'e5a184 6b397e 40224f e8acaa c33248 85243e 332445 4a202f'),
 ('b1',(97,.026,23,20,1,.95,1.12),'d59f78 5d6756 37443a caae78 574338 36291d 333337 231e1d'),
 ('b2',(105,.078,29,17,1.12,.99,1.10),'c48964 365d66 173543 93b5ae c5762c 92451c 253743 412e24')]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(role)
    width,jaw,chin,nose,shoulders,waist,size=shape
    skin,wine,edge,rose,red,shadow,pants,boot=colors.split()
    child,aunt,old,shop,bridge=[role==r for r in ('a2','b0','b1','a1','b2')]
    gold='eab562';hair='cdc4b2' if old else '312225'
    resolution=48
    mats={};parts={k:[] for k in ('face','eyes','blink','cap')}
    group='face'
    exec(Path('scripts/face_mesh.py').read_text())
    if shop:
        exec(Path('scripts/zhou_face.py').read_text())
    else:
        oval(0,39,-39,width+6,110,101,hair,18)
        for s in (-1,1):
            oval(s*width,-9,0,13,26,17,skin)
            oval(s*(width+4),-10,10,7,15,6,'ac6355')
            oval(s*(width-10),40,3,20,52,48,hair)
            if aunt:
                oval(s*width,-37,9,5,8,6,gold)
            if old or shop:
                stroke(s*39,8,15,-3,s,'ab6853',1)
                line([(s*x,y,depth(x,y)+1) for x,y in [(19,-21),(29,-29),(36,-45)]],1,'ad6650')
                for j in range(4):
                    stroke(s*19,-29-j*2,17,3,-s*5,hair,2.7,3+j)
            if old:
                for j in range(3):stroke(s*62,21-j*5,6,0,s*(2-j*2),'9a5d49',.8)
                line([(s*(41+33*cos(i*pi/16)),18+26*sin(i*pi/16),117-10*cos(i*pi/16)) for i in range(33)],2,'473737')
                line([(s*73,18,108),(s*98,12,10)],2,'473737')
            x=s*(37 if child else 40)
            stroke(x,38,20,6 if aunt else 3,s*(4 if bridge else -2),hair,2.4 if aunt else 4)
            group='eyes'
            r=9 if child else 6
            oval(x,20,depth(x,20),16,r+1,4,'fff2de',14).rotation_euler.z=s*.36
            oval(x,20,depth(x,20)+4,r,r,3,'331f22')
            oval(x-2,22,depth(x,20)+7,2,2,1,'fff7df',8)
            stroke(x,19,16,r+2,-s,'352426',1.7,3)
            group='blink'
            stroke(x,18,16,4,-s,'352426',2,2)
            group='face'
            oval(s*10,-15,depth(10,-15),3,1.6,1.4,'864835',8)
        stroke(0,-49,28 if child else 24,-9 if child else -5,1,'a14441' if aunt else '854532',2.8,2)
        if old:
            line([(-9,20,126),(0,24,127),(9,20,126)],2,'473737')
            for i in range(-3,4):
                oval(i*12,-78+abs(i)*2,depth(i*12,-78)+6,15,32-abs(i)*4,12,hair)
        group='cap'
        cap='e48b2c' if child else '302b30' if old else edge
        if aunt:
            oval(0,100,-4,91,49,78,hair,20)
            oval(0,102,-108,65,61,54,hair,18)
            for s in (-1,1):
                oval(45*s,89,55,65,45,47,hair,18).rotation_euler.y=s*.43
            for i in range(6):
                oval(84+14*sin(i*pi/3),87+14*cos(i*pi/3),80,10,10,8,'de3442')
            oval(84,87,87,9,9,7,gold)
        else:
            rings('Winter cap',[lambda a,y=y,w=w:(w*sin(a)/1000,y/1000,(w*1.07*cos(a)-12)/1000)
                for y,w in [(57,110),(61,125),(94,124),(111,119),(143,98),(168,57),(174,0)]],40,cap)
            for y in (65,92):
                line([(125*sin(i*pi/20),y,134*cos(i*pi/20)-12) for i in range(41)],2,rose)
            if old or shop:
                oval(0,59,103,114,11,73,cap,22)
                if shop:oval(0,80,122,11,11,4,gold)
            else:
                for s in (-1,1):
                    oval(s*114,16,-19,23,77,75,cap)
                    if child:
                        oval(s*85,162,0,37,39,23,cap)
                        oval(s*85,162,17,23,24,12,'75361c')
                        oval(s*40,114,103,11,14,6,hair)
                if child:
                    oval(0,86,120,34,21,11,'ffe2a6')
                    oval(0,95,132,10,7,4,hair)
                    for y,w in [(133,17),(142,21),(152,26)]:
                        line([(-w,y,93),(0,y,99),(w,y,93)],3,hair)
                    line([(0,132,98),(0,154,97)],3,hair)
                else:
                    oval(0,76,119,49,20,9,'c79b68')
    faceData=export(parts,{},tint)
    for ob in bpy.context.scene.objects:
        ob.location=pt(0,1.535,.055);ob.scale=(size,)*3
        if ob.name=='blink':ob.hide_set(True);ob.hide_render=True
    parts={};pivots={}
    fastening='frog' if aunt or old or shop else 'stud'
    tails=2 if aunt else 1 if child or old or shop else 0
    if aunt:shadow='85243e'
    exec(Path('scripts/coat_mesh.py').read_text())
    cast['npc-'+role]=dict(head=faceData,body=export(parts,pivots),size=size)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(Path('art-source/npc-'+role+'.blend').resolve()),compress=True)
# Share identical index buffers without adding a dependency to the web build.
pool={}
for actor in cast.values():
    for key in ('head','body'):
        for pair in actor[key].values():
            pair[1]=pool.setdefault(pair[1],len(pool))
Path('dist/neighbors.js').write_text(
    'window.NEIGHBORS=(function(data,indices){for(const actor of Object.values(data))'
    'for(const group of [actor.head,actor.body])for(const pair of Object.values(group))'
    'pair[1]=indices[pair[1]];return data;})('+json.dumps(cast)+','+json.dumps(list(pool))+');\n')
