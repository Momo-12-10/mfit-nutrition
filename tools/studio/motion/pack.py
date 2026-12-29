"""python3 pack.py <folder with id/00..31.png> <repo>: 32 pictures between start and end, 6 x 6 on one sheet (not wider than 4096)
Only movements where every picture is clean: no double head, nothing that fades away or bends."""
import sys,os
from PIL import Image
OK='barDip calfOne calfPress calfRaise calfRaiseFloor calfSit chestPress declinePush dips inclinePush legPress pikePush proneT proneW pushUp revCrunch ringRow scapPull scapPush'.split()
f,root=sys.argv[1:3];os.makedirs(root+'/img/move',exist_ok=True);T=0
for i in OK:
    o=Image.new('RGB',(3840,2880))
    for k in range(32):o.paste(Image.open(f'{f}/{i}/{k:02d}.png'),(k%6*640,k//6*480))
    p=f'{root}/img/move/{i}.webp';o.save(p,quality=72,method=6);T+=os.path.getsize(p)
print(len(OK),T//1024,'KB, im Schnitt',T//1024//len(OK))
