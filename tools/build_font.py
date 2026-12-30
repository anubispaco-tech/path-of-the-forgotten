"""標題字體：把 @fontsource/lxgw-marker-gothic（OFL）的分片合併，只留遊戲用到的字。改了遊戲文字後重跑。
用法：python3 tools/build_font.py <解開的 npm 套件資料夾>"""
import glob,re,sys,os,io
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.merge import Merger
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
txt=''.join(open(f,encoding='utf8').read() for f in glob.glob(R+'js/*.js')+glob.glob(R+'data/*.js')+[R+'index.html'])
need={ord(c) for c in txt if ord(c)>=0x20 and ord(c)<0x1f000}|set(range(0x20,0x7f))-{ord(c) for c in '，。、；：！？「」『』（）％＋－→▲▼▾・·…—✦　'}
P=[];got=set()
for f in sorted(glob.glob(sys.argv[1]+'/files/*400-normal*.woff2'),key=len):
    t=TTFont(f);m=set(t.getBestCmap());k=(m&need)-got
    if not k:continue
    o=subset.Options(layout_features=[],hinting=False,notdef_outline=True,glyph_names=False);s=subset.Subsetter(o);s.populate(unicodes=k);s.subset(t);t.flavor=None
    for x in('GSUB','GPOS','GDEF','vhea','vmtx','VORG','BASE','STAT','gasp','DSIG'):
        if x in t:del t[x]
    p=f'/tmp/_f{len(P)}.ttf';t.save(p);P.append(p);got|=k
m=Merger().merge(P);m.flavor='woff2';m.save(R+'assets/fonts/title.woff2')
print(len(P),'片',len(got),'字',os.path.getsize(R+'assets/fonts/title.woff2')//1024,'KB','缺',''.join(chr(c) for c in need-got if 0x4e00<=c<=0x9fff))
