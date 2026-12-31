"""把 sound_log.py 記下的聲音疊成混音，量響度、密度、同時聲數。用法：mix_sfx.py log.json [場次 輸出.wav]"""
import sys,json,re,subprocess,os,numpy as np
from collections import Counter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SR=44100
pcm=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',R+'/assets/audio/sfx1.mp3','-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,'<i2')/32768.;t0=np.abs(pcm[:int(SR*.24)]).argmax()/SR
M=json.loads(re.search(r'\{.*\}',open(R+'/data/sfx_meta.js').read())[0]);J=json.load(open(sys.argv[1]))
def mix(L,a=0,z=1e9):
    L=[q for q in L if a<=q[2]<z];T=min(z,max(q[2] for q in L)+4)-a;o=np.zeros(int(SR*(T+4)));pol=np.zeros(int(T*20)+100)
    for n,i,t,v,r,x in L:
        s,d=M[n][i];k=int((t0+s)*SR);w=pcm[k:k+int(d*SR)];w=np.interp(np.arange(0,len(w),r),np.arange(len(w)),w);p=int((t-a)*SR);w=w[:len(o)-p];o[p:p+len(w)]+=w*v;pol[int((t-a)*20):int((t-a+d/r)*20)+1]+=1
    return o*.55,pol,T
if len(sys.argv)>3:   # 指定時段輸出；第 6 個參數給曲名就連音樂一起疊（音量比例和遊戲相同）
    o,_,_=mix(J[sys.argv[2]],*(map(float,sys.argv[4:6])));o=o/max(1,np.abs(o).max());b=['-stream_loop','-1','-i',R+f'/assets/audio/bgm_{sys.argv[6]}.mp3','-filter_complex',f'[0]acompressor=threshold=-14dB:ratio=6:attack=3:release=250[a];[1]volume=.45[b];[a][b]amix=2:duration=first:normalize=0,volume=3,alimiter=limit=.93:level=0,afade=t=out:st={len(o)/SR-2}:d=2','-ac','2','-b:a','112k'] if len(sys.argv)>6 else []
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-',*b,sys.argv[3]],input=(o*32767).astype('<i2').tobytes())
else:
    for k,L in J.items():
        if not L:continue
        o,pol,T=mix(L);w=int(SR*.4);e=np.sqrt((o[:len(o)//w*w].reshape(-1,w)**2).mean(1));C=Counter(q[0] for q in L);act=e[e>1e-4]
        print(f"{k}: {T:.0f} 秒，每秒 {len(L)/T:.1f} 個，同時 平均{pol.mean():.1f} 最多{pol.max():.0f}，響度 中位{np.median(act):.3f} 九成{np.percentile(act,90):.3f} 峰{np.abs(o).max():.2f} 超過1的時間{100*(np.abs(o)>1).mean():.2f}%");print('   ',' '.join(f'{a}:{b}' for a,b in C.most_common(40)))
