from PIL import Image
import glob,shutil,sys
D='/home/claude/work/bl/'
for w in 'mihv':
    F=sorted(f for f in glob.glob(D+f'f2/{w}[0-9][0-9].png'));n=len(F);r=-(-n//6);S=Image.new('RGBA',(6*400,r*400))
    for i,f in enumerate(F):S.paste(Image.open(f).resize((400,400),1),(i%6*400,i//6*400))
    S.save(D+f'__lab/f2_{w}.png');print(w,n)
for k in 'cs':
    for s in 'po':shutil.copy(D+f'bg_{k}_{s}.png',D+'__lab/')
