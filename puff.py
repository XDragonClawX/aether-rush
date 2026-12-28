import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
np.random.seed(34)
N=512
y,x=np.mgrid[-1:1:complex(N),-1:1:complex(N)]
def noise(n):
 return np.array(Image.fromarray(np.random.randn(n,n).astype('f')).resize((N,N),Image.Resampling.BICUBIC))
out=[]
for k in range(4):
 f=sum(noise(6*2**i)*.56**i for i in range(7))
 d=np.zeros_like(f)
 for j in range(36):
  u,v=np.random.uniform(-.55,.55,2)
  r=np.random.uniform(.12,.39)*(1-.3*np.hypot(u,v))
  d=np.maximum(d,r-np.hypot(x-u,y-v))
 d=np.maximum(d,.53-np.hypot(x,y))
 d+=.044*f
 d-=np.maximum(0,np.hypot(x,y)-.78)
 a=np.clip(d*17+.45,0,1)*np.clip((.97-np.hypot(x,y))*10,0,1)
 l=gaussian_filter(d,3)
 light=np.clip((l-np.roll(l,-16,axis=0))*5+.32-d*.75+.06*f,0,1)
 edge=np.exp(-np.abs(d-.014)*15)*np.clip(1+y,0,1.3)
 rgb=np.array([.032,.021,.11])+light[...,None]**1.7*np.array([.39,.24,.68])+edge[...,None]*np.array([.68,.17,.27])
 out.append(np.uint8(255*np.clip(np.dstack((rgb,a)),0,1)))
Image.fromarray(np.vstack(out)).save('puffs.png')
