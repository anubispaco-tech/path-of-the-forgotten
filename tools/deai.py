"""一次性轉換（v1.26）：紫色底改成石板灰綠、圓角收成 2–3px、拿掉中文字距"""
import re,colorsys,sys
def col(m):
    h=m.group(1);n=len(h)
    if n in(3,4):f=''.join(c*2 for c in h)
    else:f=h
    r,g,b=[int(f[i:i+2],16)/255 for i in(0,2,4)];a=f[6:8];H,L,S=colorsys.rgb_to_hls(r,g,b);H*=360
    if not(225<=H<=325) or S<.03:return m.group(0)
    if L<.36 or S<.3:pass
    else:return m.group(0)
    r,g,b=colorsys.hls_to_rgb(150/360 if L<.5 else 70/360,L,min(S*.42,.16));return '#%02x%02x%02x'%tuple(round(v*255) for v in(r,g,b))+a
def rad(m):
    def one(x):
        v=float(x.group(1));return x.group(0) if v==0 else ('2px' if v<=6 else '3px')
    return 'border-radius:'+re.sub(r'(\d+(?:\.\d+)?)px',one,m.group(1))
for f in sys.argv[1:]:
    s=open(f).read();s=re.sub(r'#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b',col,s) 
    if f.endswith('.css'):
        s=re.sub(r'border-radius:([^;}]+)',rad,s);s=re.sub(r'letter-spacing:[^;}]+;?',lambda m:m.group(0) if '-' in m.group(0)[15:] else '',s)
    open(f,'w').write(s)
