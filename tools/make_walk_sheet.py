#!/usr/bin/env python3
"""걷기 GIF -> 가로로 이어 붙인 스프라이트 시트(PNG). 사용: python tools/make_walk_sheet.py 걷기.gif assets/player_walk.png
출력되는 JSON(프레임 수·크기·발 기준점)을 game.js의 WS에 넣으면 된다."""
import sys,json
from PIL import Image,ImageSequence
import numpy as np
src,out=sys.argv[1],sys.argv[2];TH=504   # TH: 서있는 그림(player.png)과 같은 키 기준
im=Image.open(src);fr=[];dur=[]
for f in ImageSequence.Iterator(im):
    dur.append(f.info.get('duration',100));fr.append(np.array(f.convert('RGBA')))
def clean(a):                                   # 투명 처리 + 떨어진 점(잡티) 제거
    a=a.copy();a[a[:,:,3]<24]=0;m=a[:,:,3]>0
    try:
        from scipy import ndimage
        lab,n=ndimage.label(m,structure=np.ones((3,3)));cnt=ndimage.sum(m,lab,range(1,n+1))
    except Exception:
        from collections import deque
        H,W=m.shape;lab=np.zeros((H,W),np.int32);cnt=[];n=0
        for y,x in zip(*np.nonzero(m)):
            if lab[y,x]:continue
            n+=1;lab[y,x]=n;q=deque([(y,x)]);c=0
            while q:
                cy,cx=q.popleft();c+=1
                for dy in(-1,0,1):
                    for dx in(-1,0,1):
                        ny,nx=cy+dy,cx+dx
                        if 0<=ny<H and 0<=nx<W and m[ny,nx] and not lab[ny,nx]:lab[ny,nx]=n;q.append((ny,nx))
            cnt.append(c)
    keep=[i+1 for i,c in enumerate(cnt) if c>=0.005*max(cnt)]
    a[~np.isin(lab,keep)]=0;return a
fr=[clean(a) for a in fr]
bbs=[Image.fromarray(a).getbbox() for a in fr]
U=(min(b[0] for b in bbs),min(b[1] for b in bbs),max(b[2] for b in bbs),max(b[3] for b in bbs))
hs=sorted(b[3]-b[1] for b in bbs);k=TH/hs[len(hs)//2]           # 프레임 키의 중앙값을 TH에 맞춤
fw=round((U[2]-U[0])*k);fh=round((U[3]-U[1])*k);sheet=Image.new('RGBA',(fw*len(fr),fh),(0,0,0,0));feet=[]
for i,a in enumerate(fr):
    p=Image.fromarray(a).crop(U).convert('RGBa').resize((fw,fh),Image.LANCZOS).convert('RGBA');sheet.paste(p,(i*fw,0))
    al=p.getchannel('A');r=al.crop((0,int(fh*.88),fw,fh)).getbbox()
    if r:feet.append((r[0]+r[2])/2)
sheet.save(out,optimize=True)
print(json.dumps({'n':len(fr),'fw':fw,'fh':fh,'ax':round(sum(feet)/len(feet)),'ay':fh-9,'ms':round(sum(dur)/len(dur)),'durs':dur,'size':im.size}))
