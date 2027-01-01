/* 被遺忘者之路 · 羊年造型（羊角、羊王鐮刀、紅披風）。圖在 assets/paint/look_goat.webp，產生：tools/build_goatlook.py */
'use strict';
const GT_H={bone:{n:'骨白羊角',w:2.2,y:-.62},obs:{n:'黑曜羊角',w:2.05,y:-1.2},lava:{n:'熔岩羊角',w:2.25,y:-.72},gold:{n:'黃金羊角',w:2.4,y:-.74}};
if(PT.meta.doll){const M=PT.meta.doll;
  for(const k in GT_H){const q=GT_H[k];M.f['f_h_'+k]=M.f['b_h_'+k]=LOOK_G['f_h_'+k];M.head['h_'+k]={w:q.w,x:q.x||0,y:q.y};M.headb['h_'+k]={w:q.w,x:0,y:q.y}}
  const f=M.f['w_x_goat']=LOOK_G.w_x_goat;LX_W.goat={g:.56,x:.66,a:[4,10,40],n:'羊王大鐮刀',gl:'#ff6a3a',c:'necro',h:1.42};M.weap.x_goat={h:1.42,g:.56,x:.66,a:[4,10,40],s:260*1.42/f[3]};
  const c=M.f.backg_ram=LOOK_G.backg_ram;M.f.backg_ramb=LOOK_G.backg_ramb;M.back.backg_ram={w:2.3,h:2.55,y:.66,a:.04}}
{const f=partThumb;partThumb=function(k){const q=LOOK_G['f_'+k]||LOOK_G['w_'+k]||LOOK_G[k];if(!q||!PT.tex.look_goat)return f(k);const cv=document.createElement('canvas');cv.width=cv.height=96;const r=Math.min(90/q[2],90/q[3]);cv.getContext('2d').drawImage(PT.tex.look_goat.image,...q,48-q[2]*r/2,48-q[3]*r/2,q[2]*r,q[3]*r);return cv.toDataURL()}}
