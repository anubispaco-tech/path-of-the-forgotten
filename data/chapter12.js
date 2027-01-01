/* 第十二章「失序的庭園」（v1.51.0）：關卡、怪物、任務、主題。機制在 js/garden.js
 * 一章走過三個季節：冬（雪牆，打得碎）→ 春（會長大的荊棘）→ 秋（強風，躲到樹籬後面）→ 最後四季混在一起
 * packs：[最低深度, 權重, {怪:數量}, 最高深度] */
(function(D){'use strict';
const W=.25,S=.49,A=.73;
D.STAGES.splice(D.STAGES.findIndex(s=>s.id==='c11')+1,0,{ id:'c12', type:'main', cont:2, ch:'第十二章', name:'失序的庭園', theme:'garden', lv:42, req:'c11', few:.52,
  desc:'王室的花園沒有人照顧，四季在這裡忘了輪流。雪還沒化，玫瑰就開了，葉子一直在掉。',
  pool:[['gsnow',3],['gcrow',3],['grose',3],['gbee',3],['gsun',2],['gscare',3],['gwind',2]], late:[['gbear',2]], elite:['gbear','gsnow','gscare'], boss:'gardenq', solo:['gcrow','grose','gscare'],
  packs:[[0,3,{gsnow:1,gcrow:1},W],[0,3,{gcrow:2},W],[.08,2,{gsnow:2},W],[.12,2,{gsnow:1,gcrow:2},W],
    [W,3,{grose:1,gbee:1},S],[W,2,{grose:2},S],[W,2,{gbee:1,gsun:1},S],[.34,3,{grose:1,gsun:1,gbee:1},S],[.38,2,{gbear:1,gbee:1},S],
    [S,3,{gscare:2},A],[S,3,{gscare:1,gwind:1},A],[.56,2,{gwind:2},A],[.6,2,{gbear:1,gwind:1},A],[.6,2,{gscare:2,gwind:1},A],
    [A,3,{gsnow:1,grose:1,gscare:1}],[A,2,{gcrow:2,gsun:1}],[A,2,{gbear:1,gbee:1,gcrow:1}],[A,2,{gwind:1,gsnow:1,gsun:1}],[.85,2,{gbear:1,gscare:1,grose:1}]],
  reward:{ xp:23500, gold:4300, shards:134, gear:5 },
  first:{ crystals:600, unlock:[], text:'庭園的季節重新開始走了' } });
const c11=D.STAGES.find(s=>s.id==='c11');if(c11)c11.first.text+='、第十二章';

const E=(k,n,scale,r,hp,dmg,spd,cost,xp,gold,o)=>{D.ENEMIES[k]=Object.assign({n,model:'sk_warrior',scale,r,hp,dmg,spd,ai:'k11',k11:k,cost,xp:+(xp*1.7).toFixed(1),gold,debris:'#8a9a6a'},o)};
E('gsnow','掃雪守衛',.72,.48,350,33,2.1,3,4,[5,8],{debris:'#cfe4f2'});
E('gcrow','冰羽鴉',.6,.42,180,33,3,2,2,[3,6],{fly:.5,debris:'#3a4a66'});
E('grose','噬人玫瑰',.7,.46,260,33,1.9,2.6,3,[4,7],{debris:'#a03038'});
E('gbee','花盆蜂',.58,.42,190,31,2.5,2.2,2,[4,7],{fly:.45,debris:'#c8a03a'});
E('gsun','向日葵祭司',.68,.42,230,34,1.8,3,4,[5,9],{bolt:'#ffd04a',debris:'#d8a03a'});
E('gscare','稻草人',.68,.42,230,38,2.4,2.6,3,[4,8],{debris:'#a8824a'});
E('gwind','落葉之靈',.68,.46,260,30,2.1,3,3,[5,8],{fly:.25,debris:'#d8702a'});
E('gbear','樹籬巨熊',.82,.68,640,44,1.7,5,7,[8,12],{debris:'#4a7a3a'});
D.ENEMIES.gardenq={ n:'失時園主 · 歐蒂莉亞', model:'sk_mage', scale:1.45, r:1.1, hp:10200, dmg:55, spd:2.1, ai:'boss', boss:1, gold:[250,300], tint:'#c8b890', bolt:'#ffb04a', minion:'gcrow', debris:'#8a6a4a', moves:['shear','frostrow','bloom','gale','shear','nova','summon'],
  phases:[.72,.46,.2], phase:'seasons', phaseHint:'每一次轉階段換一個季節：找空的那一條路站', quotes:['「葉子掉了就該撿起來，為什麼沒有人撿？」','「我只是想讓花多開一天。」','「春天……輪到春天了嗎？」'] };

const R=D.RULES;R.tough.c12={hp:1.6,dmg:4.1};
/* 雪牆 hp 打幾下會碎；荊棘 per 一次呼吸秒數、dmg 每次扣最大生命比例；強風 calm 間隔、warn 預告、on 持續、pw 推力 */
R.garden={snow:5,vine:{per:13,dmg:.04,tick:.8,slow:.55},wind:{calm:6,warn:1.4,on:2.8,pw:2.7}};
D.THEMES.garden={ name:'失序的庭園', kind:'dungeon', terr:1, fog:'#0a100e', torch:'#ffc46a', torchCore:'#fff2d0', hemiSky:'#b8c8b8', hemiGround:'#1c2418', sun:'#f0ecd8', amb:.78, card:['#24361f','#0c130c','#ffd08a'],
  kit:{ tint:'#c8d0b8', banner:'banner_thin_white', obstacles:['pillar_decorated','halloween/coffin','pillar'], decor:['candle_triple','halloween/coffin','halloween/bone_A'] } };

const P=D.PAINT;Object.assign(P.chars,{gsnow:{h:2.6},gcrow:{h:1.9,float:1},grose:{h:2.6},gbee:{h:2,float:1},gsun:{h:2.75},gscare:{h:2.65},gwind:{h:2.9,float:1},gbear:{h:3.3},gardenq:{h:5.4}});
P.themes.garden={open:1,ob:['gcol','gang','gurn'],boss:'gcol',deco:['gbush','gtree','ggrave','glamp','gbarrow','gurn','gdial','garch','ggrave','gtree']};
Object.assign(P.props,{gang:{h:3,r:.75},gcol:{h:3.3,r:.6},gurn:{h:2.4,r:.6},gdial:{h:2.2,r:.55},gtree:{h:3.4,r:.5},gfoun:{h:3.2,r:1},ggrave:{h:2,r:.7},glamp:{h:3.2,r:.3,glow:'#ffc46a'},gchest:{h:1.7,r:.8},gbarrow:{h:1.9,r:.8},gbush:{h:1.8,r:.8},garch:{h:3.3,r:.8}});
Object.assign(P.bolts,{});P.bossFace.gardenq='gardenq';P.npc.mortimer='mortimer';

D.WORLD2.nodes.splice(6,0,{ id:'c12', x:85, y:43, icon:'grove' });D.WORLD2.road.push('c12');
D.NPCS.mortimer={ n:'老花匠 莫蒂默', face:[128,260], col:'#b8e07a', where:'c12' };
D.QUESTS.push(
  { id:'q12a', npc:'mortimer', t:'掃不完的雪', type:'kill', k:['gsnow','gcrow'], st:'c12', n:80,
    say:'你頭上有東西。喔，沒有，是我頭上有東西，發芽了。前面那段路下雪下了四十年，雪牆擋路就打碎它，多打幾下就好。',
    done:'路出來了！我都忘了這裡有路。', reward:{ xp:7200, gold:4700 } },
  { id:'q12b', npc:'mortimer', t:'修枝', type:'kill', k:['grose','gbee'], st:'c12', n:80,
    say:'玫瑰以前很乖的，只吃肥料。荊棘會自己長大又縮回去，等它吐氣的時候再過，不要跟它搶地方。',
    done:'嗯，這樣看起來像花園了。只是花會咬人。', reward:{ xp:7200, dust:260 } },
  { id:'q12c', npc:'mortimer', t:'起風的時候', type:'kill', k:['gscare','gwind'], st:'c12', n:70,
    say:'稻草人是我做的，我對不起大家。風大的時候躲到樹籬後面，站在空地上會被吹去餵玫瑰。',
    done:'葉子終於落到地上了。四十年來第一次。', reward:{ xp:7200, shards:180 } },
  { id:'q12d', npc:'mortimer', t:'園主的剪刀', type:'boss', st:'c12', n:1,
    say:'歐蒂莉亞小姐不是壞人，她只是捨不得。花謝的那天她把時鐘藏了起來，從那天開始，季節就不知道該輪到誰了。',
    done:'她把時鐘還我了。上面停在春天的第一天。', reward:{ xp:10200, crystals:490 } },
  { id:'q12e', npc:'mortimer', t:'下一個春天', type:'clear', st:'c12', diff:'h', n:1,
    say:'季節開始走了，走得有點急，可能是太久沒走了。你再陪它走一圈，我去找種子。',
    done:'你看，我頭上這株開花了。是蒲公英，我還以為會是玫瑰。', reward:{ xp:10800, crystals:530 } });
const Ac=D.ACHIEVEMENTS;Ac.splice(Ac.findIndex(a=>a.id==='a_c11')+1,0,{ id:'a_c12', n:'四季輪流', d:'首次通關第十二章', ev:'clear:c12', r:600 });
})(window.POF_DATA);
