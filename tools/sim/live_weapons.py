import base64
pg.wait_for_timeout(800)
K='crossbow1 trident wscythe wbow x_dragon x_thunder x_moon staff2'.split()
r=ev("""async(K)=>{closeModal();const c=hubChar,R=c.rig,W=300,H=380,o=document.createElement('canvas');o.width=W*8;o.height=H*3;const x=o.getContext('2d');x.fillStyle='#26312d';x.fillRect(0,0,o.width,o.height);const bk=['','backx_phoenix','backx_ghost','backx_frost','backx_night','backx_seraph'];
 const T=performance.now();let n=0;K.forEach((w,i)=>{const L=Object.assign({},R.L,{weap:w,wg:'',back:i>99?bk[(i-16)%6]:''});R.L=L;R.lt=99;R.wk='';R.lq=[];R.run=0;R.ap=1;for(let k=0;k<50;k++){R.lt=99;R.t+=.033;rgDraw(c);n++}x.drawImage(R.cv,150,0,W*1.36,H*1.36,(i%8)*W,(i/8|0)*H,W,H);x.fillStyle='#ff0';x.fillText(w+(R.lv?' '+R.lv.E.length:' X'),(i%8)*W+6,(i/8|0)*H+12)});return[o.toDataURL('image/jpeg',.88),(performance.now()-T)/n,RG_S.ms]}""",K)
open('/tmp/lv.jpg','wb').write(base64.b64decode(r[0].split(',')[1]));print('ms/draw',r[1:])
