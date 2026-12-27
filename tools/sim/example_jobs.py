import json
# 自然進度的角色：帳號等級、裝備
LV={'c1':(1,1,0,0),'c2':(6,4,1,3),'c3':(11,7,2,4),'c4':(15,10,2,6),'c5':(19,14,2,8),'c6':(25,18,2,10),'c7':(30,22,3,10)}
def tal(p):
    o=[('t_start',1),('t_atk',5),('t_hp',5),('t_regen',3),('t_crit',5),('t_def',5),('t_spd',5),('t_rev',1),('t_xp',5),('t_critM',5)];d={}
    for k,m in o:
        c=min(m,p);d[k]=c;p-=c
    return d
YT=dict(t_atk=5,t_crit=5,t_spd=5,t_critM=5,t_hp=5,t_def=5,t_regen=3,t_rev=1,t_start=1,t_xp=5,t_roll=3,t_gold=5,t_magnet=2)
YOU={"atk":4300,"hp":6897,"def":.45,"aspd":1.5,"crit":.8,"critM":2.9,"regen":.009,"xpM":1.8}
YOU4={"atk":1100,"hp":5019,"def":.4,"aspd":1.5,"crit":.75,"critM":2.9,"regen":.009,"xpM":1.8}
a=[];b=[]
for c,(l,gl,r,up) in LV.items():
    acts=['burst'] if c in('c1','c2','c3','c4') else ['burst','step']
    a.append(dict(id=c,n=24,label=f'{c} 自然進度',opt=dict(sk=.25,lvl=l,tal=tal(l-1),gear=dict(r=r,lv=gl,up=up),acts=acts)))
for c in LV:
    a.append(dict(id=c,n=6,label=f'{c} 地獄 你',opt=dict(sk=.25,lvl=51,tal=YT,st=YOU,diff='x',acts=['step','blizzard'])))
for k,t in((None,0),('k_ring',0),('k_reap',0),('k_spike',1),('k_vamp',1),('k_fate',2),('k_loop',2)):
    b.append(dict(id='tw14',n=22,label=f'tw14 {k}',opt=dict(sk=.25,lvl=39,tal=YT,st=YOU4,key={t:k} if k else {},acts=['step','blizzard'],stopSeg=25,maxT=9000)))
    b.append(dict(id='c5',n=30,label=f'c5h {k}',opt=dict(sk=.25,lvl=19,tal=tal(18),gear=dict(r=2,lv=14,up=8),diff='h',key={t:k} if k else {},acts=['burst','step'])))
json.dump(a,open('ja.json','w'));json.dump(b[::2],open('jb.json','w'));json.dump(b[1::2],open('jc.json','w'))
