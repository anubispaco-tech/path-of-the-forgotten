/* 被遺忘者之路 · 無盡雪原 v1.13.0：20 波、雪原物件、聖騎士／死靈法師／遊俠
 * 接在 data/endless.js 後面；技能的程式在 js/endless2.js */
'use strict';
(function(D){const E=D.EN,R=E.rule;
Object.assign(R,{goal:20,ultAt:10,mid:12,hpK:[.31,.041],dmgK:.105,alive:w=>Math.min(84,13+w*4.2)});
/* 雪原物件：權重；r 是碰撞半徑（佔高度無關），h 高度在 data/snow_meta.js */
E.deco=[['pine1',5],['pine2',5],['rock',3],['ice',2.2],['spire',1],['grave',1.6],['dead',1.8],['sword',1],['col',.9],['arch',.7],['camp',.5],['totem',.8]];
E.decoC={pine1:{r:.62},pine2:{r:.55},rock:{r:1.0},ice:{r:.7,glow:'#6ab8ff'},spire:{r:.85,glow:'#6ab8ff'},grave:{r:.62},dead:{r:.34},sword:{r:.3},col:{r:.6},arch:{r:.5},camp:{r:.62,glow:'#5a9aff'},totem:{r:.3}};
for(const k in E.decoC)E.decoC[k].h=SN_M.h[k]*(k==='pine1'||k==='arch'||k==='spire'?.86:.92);
E.waves=E.waves.slice(0,9).concat([
  [['frostghost',4],['stargoyle',2],['icemin',4]],
  [['bonehound',4],['stargoyle',3],['courtnec',2]],
  [['iceguard',3],['hexer',1.6],['frostghost',4],['golem',.8]],
  [['stargoyle',4],['bonehound',3],['hexer',1.8]],
  [['golem',1.4],['iceguard',2.4],['courtnec',2.2],['icemin',4]],
  [['frostghost',5],['bonehound',4]],
  [['golem',1.6],['stargoyle',3],['hexer',2],['courtnec',2]],
  [['iceguard',3],['bonehound',4],['courtnec',2.4],['frostghost',3]],
  [['golem',2],['hexer',2.4],['stargoyle',4],['iceguard',2]],
  [['golem',2],['bonehound',4],['courtnec',2.6],['stargoyle',4],['hexer',2]],
  [['iceguard',2],['frostghost',4],['bonehound',3],['golem',1]]]);
E.noSch={hit:'shadow',wk:'shadow',ec:'#cfc0ff',tc:'#e8e0ff',circ:'cv',pal:'star'};
Object.assign(E.schools.fire,{hit:'hit',wk:'fire',ec:'#ff9a4a',tc:'#ffb27a',circ:'co'});
Object.assign(E.schools.frost,{hit:'frost',wk:'ice',ec:'#bfe8ff',tc:'#bfe4ff',circ:'ci'});
Object.assign(E.classes,{
  paladin:{n:'聖騎士',d:'天降審判，或貼身硬扛',c:'#ffd98a',on:1,look:{robe:'2_1',head:'helmet0',weap:'blade0',back:''},schools:['holy','guard']},
  necro:{n:'死靈法師',d:'帶一群亡者，或讓瘟疫蔓延。受到的傷害至少 -22%',c:'#9dff6a',on:1,look:{robe:'3_1',head:'hood0',weap:'staff0',back:''},schools:['summon','plague']},
  ranger:{n:'遊俠',d:'遠處放箭，或近身暗殺。20% 機率閃避',c:'#c8a2ff',on:1,look:{robe:'1_1',head:'hood0',weap:'crossbow0',back:''},schools:['arrow','shade']}});
Object.assign(E.schools,{
  holy:{n:'審判',c:'#ffd870',pal:'holy',st:3,ic:'s_judge',d:'中遠程。聖光彈跳、天譴落下，站穩了打。',look:{robe:'0_2',head:'helmet2',weap:'blade1'},basic:'hbolt',ult:['judge','wings'],hit:'hit',wk:'holy',ec:'#ffe09a',tc:'#ffe2a0',circ:'cv',ct:[1.5,2.3,.22]},
  guard:{n:'守護',c:'#ffb04a',pal:'holy',st:3,ic:'s_bulwark',d:'貼身橫掃，越打越硬。天生減傷 18%、生命 +30。',look:{robe:'2_2',head:'helmet1',weap:'axe1'},basic:'gslash',ult:['quake','aegis'],hit:'hit',wk:'holy',ec:'#ffd08a',tc:'#ffd89a',circ:'cv',ct:[1.5,1.95,.2]},
  summon:{n:'召喚',c:'#9dff6a',pal:'soul',st:4,ic:'s_skel',d:'骷髏、骨魔像替你打，自己專心走位。擊殺會回血。',look:{robe:'3_2',head:'hood1',weap:'staff1'},basic:'sbolt',ult:['army','bdrag'],hit:'soul',wk:'soul',ec:'#b8ff9a',tc:'#c4ffae',circ:'cg'},
  plague:{n:'瘟疫',c:'#c8e04a',pal:'soul',st:4,ic:'s_cloud',d:'中毒會疊加、會傳染。前期慢，怪越多越可怕。',look:{robe:'1_2',head:'hood2',weap:'staff1'},basic:'pbolt',ult:['pandemic','pking'],hit:'soul',wk:'plague',ec:'#d8f06a',tc:'#dcf08a',circ:'cg',ct:[1.5,1.1,.2]},
  arrow:{n:'箭雨',c:'#6fe8c0',pal:'soul',st:5,ic:'s_volley',d:'射程最遠，離敵人越遠越痛。減傷 30%、擊殺回血。',look:{robe:'1_2',head:'hood2',weap:'crossbow1'},basic:'abolt',ult:['rainall','pierceall'],hit:'frost',wk:'wind',ec:'#a8ffe0',tc:'#b4ffe4',circ:'cg',ct:[.5,1.2,1]},
  shade:{n:'影刃',c:'#c8a2ff',pal:'void',st:0,ic:'s_veil',d:'近身飛刀、高暴擊、減傷 18%、擊殺回血，靠衝刺殺進殺出。',look:{robe:'3_1',head:'hood1',weap:'blade1'},basic:'sblade',ult:['thousand','night'],hit:'shadow',wk:'shadow',ec:'#d8baff',tc:'#e0c8ff',circ:'cv'}});
const S=(s,o)=>{for(const k in o)E.skills[k]=Object.assign({s,max:o[k].ult?1:5},o[k])};
S('holy',{
  hbolt:{n:'聖光彈',ic:'s_hbolt',d:l=>`基本攻擊變成聖光，命中後彈向附近 ${1+Math.floor(l/2)} 個敵人（傷害 ${75+l*21}%）`},
  hammer:{n:'旋風聖錘',ic:'s_hammer',d:l=>`每 2.6 秒拋出 ${1+Math.ceil(l/2)} 把聖錘，向外盤旋、擊退沿途敵人`},
  smite:{n:'天譴',ic:'s_smite',d:l=>`每 3 秒，聖光劈向血最多的 ${2+l} 個敵人`},
  cons:{n:'奉獻',ic:'s_cons',d:l=>`每 6 秒在腳下展開聖域，灼燒敵人；站在裡面每秒回復 ${(1+l*.25).toFixed(1)}% 生命`},
  brand:{n:'審判印記',ic:'s_brand',d:l=>`被聖光彈打中的敵人，4 秒內受到的傷害 +${10+l*6}%，死亡時爆出聖光`},
  hwave:{n:'聖光斬',ic:'s_hwave',d:l=>`每 3.2 秒斬出貫穿全場的劍氣${l>=4?'，前後各一道':''}`},
  judge:{ult:1,n:'奧義 · 天降聖劍',ic:'s_judge',d:()=>'每 8 秒讓巨劍砸進怪群，範圍很大並重創敵人'},
  wings:{ult:1,n:'奧義 · 制裁之翼',ic:'s_wings',d:()=>'攻擊速度 +50%，聖光彈一次多射 2 發，每次命中回復少量生命'}});
S('guard',{
  gslash:{n:'重擊橫掃',ic:'s_gslash',d:l=>`基本攻擊變成大範圍揮砍（傷害 ${125+l*38}%）；附近沒人時改擲盾牌`},
  bash:{n:'盾擊',ic:'s_bash',d:l=>`每 4 秒震退前方敵人，使其幾乎無法移動 ${(1+l*.12).toFixed(1)} 秒`},
  spin:{n:'旋風斬',ic:'s_spin',d:l=>`每 5 秒旋轉 ${(1.3+l*.12).toFixed(1)} 秒，持續砍擊周圍，可邊走邊轉`},
  thornA:{n:'荊棘光環',ic:'s_thornA',d:l=>`身邊的敵人持續受傷；你受傷時反擊周圍，傷害 ${100+l*40}%`},
  bulwark:{n:'聖盾',ic:'s_bulwark',d:l=>`每 ${11-l} 秒完全擋下一次攻擊，破掉時爆開並回復 6% 生命`},
  charge:{n:'衝鋒',ic:'s_charge',d:l=>`衝刺撞飛沿途敵人（傷害 ${140+l*40}%），衝刺冷卻 -${l*6}%`},
  quake:{ult:1,n:'奧義 · 正義之錘',ic:'s_quake',d:()=>'每 6.5 秒重砸地面，周圍大範圍重創並緩速'},
  aegis:{ult:1,n:'奧義 · 不滅聖盾',ic:'s_aegis',d:()=>'受到的傷害 -25%，荊棘光環加倍；每 45 秒能擋下一次致命傷並回復 40% 生命'}});
S('summon',{
  sbolt:{n:'魂火',ic:'s_sbolt',d:l=>`基本攻擊變成魂火（傷害 ${90+l*25}%）；擊殺有 ${10+l*4}% 機率讓敵人變成臨時骷髏`},
  skel:{n:'骷髏戰士',ic:'s_skel',d:l=>`身邊保持 ${1+l} 名骷髏戰士，倒下的會補上`},
  smage:{n:'骷髏射手',ic:'s_smage',d:l=>`${1+Math.floor(l/2)} 名骷髏射手跟著你，射出可穿透的骨箭`},
  golemS:{n:'骨魔像',ic:'s_golemS',d:l=>`召喚骨魔像砸地（傷害 ${140+l*55}%），並吸引附近的敵人`},
  corpse:{n:'屍爆',ic:'s_corpse',d:l=>`任何敵人死亡時有 ${22+l*6}% 機率爆炸`},
  hands:{n:'亡者之手',ic:'s_hands',d:l=>`每 5.5 秒在怪最密的地方伸出骷髏巨手，抓住並傷害敵人`},
  frenzy:{n:'亡靈狂熱',ic:'s_frenzy',d:l=>`所有僕從傷害 +${l*20}%、攻擊速度 +${l*8}%`},
  army:{ult:1,n:'奧義 · 亡者大軍',ic:'s_army',d:()=>'每 13 秒召來 8 名骷髏戰士，戰鬥 9 秒；骷髏傷害 +25%'},
  bdrag:{ult:1,n:'奧義 · 骨龍',ic:'s_bdrag',d:()=>'召喚一頭骨龍跟著你，向怪群噴吐冰息'}});
S('plague',{
  pbolt:{n:'毒彈',ic:'s_pbolt',d:l=>`基本攻擊變成會炸開的毒彈，每次疊 ${1+Math.ceil(l/2)} 層毒`},
  cloud:{n:'毒雲',ic:'s_cloud',d:l=>`每 5 秒在怪最密的地方放出毒雲，待在裡面會不斷疊毒`},
  spread:{n:'傳染',ic:'s_spread',d:l=>`中毒的敵人死亡時，把 ${30+l*12}% 的毒傳給附近的敵人`},
  swarm:{n:'蟲群',ic:'s_swarm',d:l=>`每 3.4 秒放出 ${3+l} 隻毒蟲，自動追咬敵人`},
  frail:{n:'虛弱詛咒',ic:'s_frail',d:l=>`中毒的敵人受到的傷害 +${l*7}%，移動變慢 ${l*6}%`},
  rot:{n:'腐敗之地',ic:'s_rot',d:l=>`中毒的敵人死亡時有 ${25+l*10}% 機率留下毒池`},
  spit:{n:'瘟疫噴吐',ic:'s_spit',d:l=>`每 3.4 秒朝最近的敵人噴出 ${8+l*2} 團毒液，可穿透`},
  pandemic:{ult:1,n:'奧義 · 大流行',ic:'s_pandemic',d:()=>'每 9 秒引爆畫面內所有毒素，層數越高越痛'},
  pking:{ult:1,n:'奧義 · 疫王',ic:'s_pking',d:()=>'你走到哪，身邊的敵人就不斷中毒；所有毒傷 +60%'}});
S('arrow',{
  abolt:{n:'疾風箭',ic:'s_abolt',d:l=>`基本攻擊變成長射程的箭，穿透 ${Math.floor(l/2)} 個敵人（傷害 ${120+l*34}%）`},
  volley:{n:'箭雨',ic:'s_volley',d:l=>`每 4.6 秒在怪最密的地方降下箭雨`},
  split:{n:'分裂箭',ic:'s_split',d:l=>`箭命中後分裂成 2 支（傷害 ${32+l*10}%）`},
  barrage:{n:'連珠箭',ic:'s_barrage',d:l=>`每 3.6 秒朝最近的敵人連射 ${6+l*2} 箭`},
  trapS:{n:'爆裂陷阱',ic:'s_trapS',d:l=>`每 2.8 秒在腳下放一個陷阱，最多 5 個，踩到會炸開並緩速`},
  focus:{n:'遠射',ic:'s_focus',d:l=>`距離越遠傷害越高，最多 +${l*12}%`},
  hawkS:{n:'靈鷹',ic:'s_hawkS',d:l=>`${l>=4?2:1} 隻靈鷹不斷俯衝敵人（傷害 ${90+l*30}%）`},
  rainall:{ult:1,n:'奧義 · 萬箭齊發',ic:'s_rainall',d:()=>'每 9 秒，箭雨覆蓋整個畫面'},
  pierceall:{ult:1,n:'奧義 · 貫日',ic:'s_pierceall',d:()=>'每 4.5 秒射出一支巨箭，貫穿整條直線上的敵人'}});
S('shade',{
  sblade:{n:'影刃',ic:'s_sblade',d:l=>`基本攻擊變成 3 把近距離飛刀，出手很快（每把 ${46+l*14}%）`},
  boomer:{n:'迴旋刃',ic:'s_boomer',d:l=>`每 2.8 秒擲出 ${1+Math.floor(l/2)} 把迴旋刃，去回各打一次`},
  sstep:{n:'影步',ic:'s_sstep',d:l=>`衝刺的起點與終點爆炸（傷害 ${140+l*40}%），衝刺冷卻 -${l*7}%`},
  bleed:{n:'致命流血',ic:'s_bleed',d:l=>`暴擊率 +${l*4}%，暴擊使敵人流血 3 秒`},
  fan:{n:'刀扇',ic:'s_fan',d:l=>`每 3.8 秒向四周射出 ${10+l*2} 把飛刀`},
  clone:{n:'影分身',ic:'s_clone',d:l=>`${l>=4?2:1} 個分身跟著你一起擲刀`},
  veil:{n:'煙幕',ic:'s_veil',d:l=>`每 ${12-l} 秒，敵人貼近時自動隱身 1.5 秒：無敵且跑得更快`},
  thousand:{ult:1,n:'奧義 · 千影殺',ic:'s_thousand',d:()=>'每 8 秒，影子連續斬向 14 個敵人'},
  night:{ult:1,n:'奧義 · 永夜',ic:'s_night',d:()=>'身邊一大圈化為黑夜：敵人變慢 40%，你的暴擊率 +25%'}});
E.looks={mage:'wfrost',paladin:'whammer',necro:'wscythe',ranger:'wbow'};
})(window.POF_DATA);
