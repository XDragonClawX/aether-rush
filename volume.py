import numpy as np
from scipy.ndimage import map_coordinates,gaussian_filter
from PIL import Image
np.random.seed(174)
N=128
idx=np.indices((N,N,N),dtype='f')
def noise(n):
 return map_coordinates(np.random.randn(n,n,n).astype('f'),idx*(n/N),order=3,mode='grid-wrap')
a=noise(4)+.52*noise(8)+.32*noise(16)+.17*noise(32)+.09*noise(64)
light=gaussian_filter(np.roll(a,(3,-6,-3),(0,1,2)),2,mode='wrap')
np.clip(np.stack([a,light],-1)*38+128,0,255).astype('uint8').tofile('vol.bin')
