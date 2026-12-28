import bpy, math, random, base64, struct, json
from mathutils import Vector,noise
from math import sin,cos,pi
from pathlib import Path
def rgb(h):
    return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def add(obj,h):
    if h not in mats:
        m=bpy.data.materials.new(h);m.diffuse_color=(*rgb(h),1);mats[h]=m
    obj.data.materials.append(mats[h]);parts[group].append(obj)
    for f in obj.data.polygons:f.use_smooth=True
    return obj
def pt(x,y,z):return Vector((x,-z,y))
def ball(p,r,h,n=12,rough=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=max(6,n//2),location=pt(*p))
    ob=bpy.context.object
    for v in ob.data.vertices:
        q=v.co
        f=1+rough*(noise.noise(q*4)+.45*noise.noise(q*10))
        v.co=(q.x*r[0]*f,q.y*r[2]*f,q.z*r[1]*f)
    return add(ob,h)
def rod(p,q,r,s,h,n=8):
    a,b=pt(*p),pt(*q)
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=s,depth=(a-b).length,location=(a+b)/2)
    ob=bpy.context.object;ob.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    return add(ob,h)
def rings(name,rows,n,h):
    verts=[pt(*row(2*pi*i/n)) for row in rows for i in range(n)]
    faces=[]
    for j in range(len(rows)-1):
        for i in range(n):
            a=j*n+i;b=j*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update()
    ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);return add(ob,h)
def export(parts,pivots,tint=None):
    out={}
    for key,objects in parts.items():
        bpy.ops.object.select_all(action='DESELECT')
        for ob in objects:ob.select_set(True)
        bpy.context.view_layer.objects.active=objects[0]
        if len(objects)>1:bpy.ops.object.join()
        ob=bpy.context.object;ob.name=key
        bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
        me=ob.data;me.calc_loop_triangles()
        verts=bytearray();faces=bytearray();seen={}
        for tri in me.loop_triangles:
            for i in tri.vertices:
                k=(i,tri.material_index)
                if k not in seen:
                    seen[k]=len(seen)
                    v=me.vertices[i];x,z,y=v.co
                    material=me.materials[tri.material_index]
                    color=material.diffuse_color
                    ao=.97+random.random()*.03
                    if material.name=="e5effb" and key=='body':
                        ao*=1-.22*math.exp(-((y-.87)/.115)**2)-.14*math.exp(-((y-1.54)/.105)**2)
                    if tint: color=tint(key,material.name,x,y,-z,color)
                    verts.extend(struct.pack('<hhhBBB',round(x*10000),round(y*10000),round(-z*10000),*[round(c*255*ao) for c in color[:3]]))
                faces.extend(struct.pack('<H',seen[k]))
        out[key]=[base64.b64encode(x).decode() for x in (verts,faces)]
        print(key,len(seen),len(faces)//6)
        ob.location=pt(*pivots.get(key,(0,0,0)))
    return out
