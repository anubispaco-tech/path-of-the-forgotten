from scene import *
cam(scale=9.4,at=(-.6,0,2.55));lights();setup(640,560,28);os.makedirs(D+'fr',exist_ok=True)
for k,n in[('idle',12),('walk',12),('cast',20)]:
    for i in range(n):
        if os.path.exists(D+f'fr/{k}{i:02d}.png'):continue
        build(pose(k,i,n));push();f=D+f'fr/{k}{i:02d}.png';shot(f+'.t.png');post(Image.open(f+'.t.png')).save(f)
