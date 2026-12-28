import numpy as np
from PIL import Image,ImageDraw
np.random.seed(43)
w,h=2304,1296
y,x=np.mgrid[:h,:w].astype('f')/h
def noise(n):
 return np.array(Image.fromarray(np.random.randn(n,int(n*w/h)).astype('f')).resize((w,h),Image.Resampling.BICUBIC))
def fb(n):
 return sum(noise(n*2**i)*.59**i for i in range(7))
def c(*v):return np.array(v,dtype='f')[:,None,None]
a,b=fb(5),fb(12)
z=x-.89
v=y-.53
d=np.sqrt(z*z*.62+v*v*2)
k=abs(d-.54+.082*a+.032*b)
f=np.exp(-k*5)
rgb=c(4,5,23)+c(35,21,92)*f+c(96,32,115)*f*np.maximum(0,b*.44+.38)+c(127,62,69)*np.exp(-k*45)*np.maximum(0,a*.6+.48)
rgb+=c(65,49,121)*np.exp(-abs(v)*10)+c(140,72,81)*np.exp(-abs(v)*40)
for X,Y,R in [(1.27,.232,.115),(.48,.32,.022)]:
 r=np.hypot(x-X,y-Y)/R
 rgb+=c(40,84,169)*np.exp(-abs(r-1)*3)+c(44,23,85)*np.exp(-r*.64)
 rgb=np.where(r<1,c(104,136,224)+c(31,29,25)*(b+.4*fb(45))+c(64,55,34)*r**4,rgb)
 rgb+=c(98,125,120)*np.exp(-abs(r-1)*52)
for _ in range(4500):
 i,j=np.random.randint(28,w-28),np.random.randint(28,int(h*.55))
 s=np.random.pareto(2)*.55+.33
 if s>2:s=min(s,4)
 u=np.s_[:,j-26:j+27,i-26:i+27]
 p,q=np.mgrid[-26:27,-26:27]
 rgb[u]+=c(255,215,253)*(np.exp(-(p*p+q*q)/s**2)*1.5+.25*np.exp(-np.hypot(p,q)/s/2))
Image.fromarray(np.clip(rgb.transpose(1,2,0),0,255).astype('uint8')).save('sky.jpg',quality=95)
ridge=.417-.11*abs(z)**1.6+.024*a+.014*b
cloud=np.clip((y-ridge)*37,0,1)
col=c(31,16,75)+c(57,32,89)*np.clip(.65+.37*b,0,2)+c(157,50,82)*np.exp(-abs(y-ridge-.018)*53)
rgb=rgb*(1-cloud)+cloud*col
mist=np.clip((y-.365)/.063,0,1)**2
rgb=rgb*(1-mist)+mist*c(194,140,242)
Image.fromarray(np.clip(rgb.transpose(1,2,0),0,255).astype('uint8')).save('sky.jpg',quality=95)
