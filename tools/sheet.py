import sys
from PIL import Image
n=sys.argv[2:];ims=[Image.open('shots/%s.jpg'%k) for k in n];w,h=ims[0].size;s=640/w;H=int(h*s)
o=Image.new('RGB',(1280,H*((len(n)+1)//2)))
for i,im in enumerate(ims):o.paste(im.resize((640,H)),((i%2)*640,(i//2)*H))
o.save('shots/%s.jpg'%sys.argv[1],quality=88)
