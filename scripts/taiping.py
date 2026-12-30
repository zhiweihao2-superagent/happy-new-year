"""Bake the gate lettering. Pass MaShanZheng-Regular.ttf from google/fonts
ofl/mashanzheng as argv[1]. The project font licence is dist/assets/OFL.txt.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W,H=1024,320
rng=np.random.default_rng(70)
y,x=np.mgrid[:H,:W]
def noise(w,h):
    grid=rng.normal(size=(h,w)).astype('float32')
    return np.asarray(Image.fromarray(grid).resize((W,H),Image.Resampling.BICUBIC))
grain=noise(11,180)*.08+noise(7,53)*.09+noise(8,9)*.07+noise(W,H)*.06
edge=np.minimum(np.minimum(x,W-1-x),np.minimum(y,H-1-y))
wood=np.array([79,37,24])*(.57+.39*np.minimum(1,edge/43)+grain)[:,:,None]
mask=Image.new('L',(W,H))
d=ImageDraw.Draw(mask)
font=ImageFont.truetype(sys.argv[1],273)
for ch,cx,cy in zip('太平村',[218,511,805],[160,161,160]):
    l,t,r,b=d.textbbox((0,0),ch,font=font,stroke_width=2)
    d.text((cx-(r+l)/2,cy-(b+t)/2),ch,255,font=font,stroke_width=2)
def layer(color,alpha):
    a=np.clip(alpha,0,1)[:,:,None]
    wood[:]=wood*(1-a)+color*a
# Raised lettering with warm bevels, fine gold leaf and a soft cast shadow.
a=np.asarray(mask)/255.
layer(0,np.roll(np.asarray(mask.filter(ImageFilter.GaussianBlur(5)))/255.,(8,4),(0,1))*.84)
for i in range(5,0,-1):
    layer([119,60,19],np.roll(a,(i,1),(0,1)))
bevel=np.roll(a,(-2,-2),(0,1))-np.roll(a,(2,2),(0,1))
leaf=1.06-y*.00055+grain*.29+noise(83,61)*.045+bevel*.31
layer(np.array([246,188,96])*leaf[:,:,None],a)
# Small stepped brass corner inlays.
trim=Image.new('L',(W,H))
p=ImageDraw.Draw(trim)
for xx in [0,W-1]:
    for yy in [0,H-1]:
        p.line([(abs(xx-i),abs(yy-j)) for i,j in [(132,15),(52,15),(52,52),(15,52),(15,110)]],218,5)
        p.line([(abs(xx-i),abs(yy-j)) for i,j in [(15,15),(38,15),(38,38),(15,38),(15,15)]],210,5)
layer([191,127,53],np.asarray(trim)/255.)
Image.fromarray(np.clip(wood,0,255).astype('uint8')).save('dist/assets/taiping.webp',quality=90)
