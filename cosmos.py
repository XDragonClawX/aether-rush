from pathlib import Path
src=Path('sky.py').read_text()
exec(src[:src.index('for X')].replace('v=y-.53','v=y-.50').replace('d-.54','d-.405').replace('*.082','*.06'))
rgb*=.73
for X,Y,R in [(.94,.324,.105),(.6,.15,.06)]:
 u=(x-X)/R
 l=(y-Y)/R
 r=np.hypot(u,l)
 arm=.5+.5*np.cos(3*np.arctan2(l,u)+8*np.log(.24+r)+b*1.1)
 rgb+=c(159,72,128)*np.exp(-r*1.65)*(arm*1.65+.35)+c(255,215,155)*np.exp(-r*10)
exec(src[src.index('for X'):src.index('Image.fromarray(np.clip')].replace('(1.27,.232,.115),(.48,.32,.022)','(1.136,.206,.091)').replace('4500','6700').replace('*.55+.33','*.34+.24').replace('min(s,4)','min(s,3)').replace('.25*np.exp','.15*np.exp'))
ridge=.478-.14*abs(z)**1.4+.024*a+.016*b
cloud=np.clip((y-ridge)*53,0,1)
col=c(22,12,52)+c(46,27,84)*np.clip(.65+.4*b,0,2)+c(187,58,98)*np.exp(-abs(y-ridge-.018)*60)
rgb=rgb*(1-cloud)+cloud*col
mist=np.clip((y-.429)/.071,0,1)**2
rgb=rgb*(1-mist)+mist*c(164,125,223)
Image.fromarray(np.clip(rgb.transpose(1,2,0),0,255).astype('uint8')).save('cosmos.jpg',quality=96)
