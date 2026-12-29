"""python3 pack.py <folder with id/00..15.png> <repo>: 16 pictures between start and end, 4 x 4 on one sheet"""
import sys,os
from PIL import Image
BAD='catCow chestRow chinUp bandPull barCurl cableTwist closeBench kneeRaise legCurl legExtension lyingCurl rotThrow sideLunge stepUp pullUp fingers gobletSquat wideRow legOut'.split()
f,root=sys.argv[1:3];os.makedirs(root+'/img/move',exist_ok=True);T=0;ids=[]
for i in sorted(os.listdir(f)):
    if i in BAD:continue
    o=Image.new('RGB',(2560,1920))
    for k in range(16):o.paste(Image.open(f'{f}/{i}/{k:02d}.png'),(k%4*640,k//4*480))
    p=f'{root}/img/move/{i}.webp';o.save(p,quality=72,method=6);T+=os.path.getsize(p);ids.append(i)
print(len(ids),T//1024,'KB, im Schnitt',T//1024//len(ids));print(' '.join(ids))
