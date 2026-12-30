"""Bake longitudinal grain, worn lacquer and contact shadows for gate timber."""
import numpy as np
from PIL import Image

rng = np.random.default_rng(71)
def noise(w,h):
    field = rng.normal(size=(h,w)).astype('f')
    return np.asarray(Image.fromarray(field).resize((512,512),Image.Resampling.BICUBIC))

y,x = np.mgrid[0:512,0:512]/512
wear = noise(15,10)*.6 + noise(65,28)*.4 + noise(512,512)*.25
grain = noise(165,5)*.55 + noise(480,14)*.38
edge = np.minimum(y,1-y)
shade = 201 + 28*grain + 21*wear - 73*np.exp(-edge*30)
chips = np.clip((wear+grain*.48+np.exp(-edge*20)-1.3)*3,0,1)
rgb = shade[:,:,None]*[1,1,1] + chips[:,:,None]*[-10,55,72]
Image.fromarray(np.clip(rgb,0,255).astype('uint8')).save('dist/assets/gate-grain.webp',quality=85)
