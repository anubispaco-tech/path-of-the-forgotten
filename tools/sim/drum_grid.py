"""量每首曲子的拍子與程式排鼓的格線差多少（毫秒）：用起音強度和 16 分格線對齊"""
import subprocess,numpy as np,re
B={'stage':108,'stage2':122,'snow':126,'lava':116,'desert':104,'tower':100,'dodge':140,'drown':72,'temple':88,'rift':76};SR=44100;H=128
for n,b in B.items():
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f'assets/audio/bgm_{n}.mp3','-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,'<i2')/32768.
    F=np.lib.stride_tricks.sliding_window_view(x,512)[::H];S=np.log1p(200*np.abs(np.fft.rfft(F*np.hanning(512),axis=1)));o=np.maximum(0,np.diff(S,axis=0)).sum(1);t=(np.arange(len(o))*H+256+H)/SR
    g=60/b;best=max((np.interp(.3+d+np.arange(0,int((len(x)/SR-.8)/g))*g,t,o).mean(),d) for d in np.arange(-.12,.12,.002));print(n,f'長度 {len(x)/SR:.3f}','最佳偏移 %+.0f ms'%(best[1]*1000),'強度比 %.1f'%(best[0]/o.mean()))
