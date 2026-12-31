/* 第十一章「淹沒的王都」（v1.44.0）：關卡、怪物、任務、主題。機制在 js/terrain.js、js/chapter11.js
 * k11：招式名稱；swim：可以走水坑；cost 高＝數量少但耐打；packs：固定隊伍，[最低深度 0~1, 權重, {怪:數量}] */
(function(D){'use strict';
D.STAGES.splice(D.STAGES.findIndex(s=>s.id==='c10')+1,0,{ id:'c11', type:'main', cont:2, ch:'第十一章', name:'淹沒的王都', theme:'drown', lv:38, req:'c10', few:.5,
  desc:'海水退去以後，一座城露了出來。城裡的人沒有走，他們只是一直在等潮水。',
  pool:[['tshield',3],['tarcher',3],['tmage',2],['tjelly',3],['teel',3]], late:[['tpriest',1],['tanchor',2],['tpuffer',2]], elite:['tanchor','tshield','tmage'], boss:'drownqueen',
  packs:[[0,3,{tshield:1,tarcher:1}],[0,3,{teel:2}],[0,2,{tjelly:2}],[0,2,{tmage:1,tshield:1}],[.25,3,{tshield:1,tarcher:2}],[.25,2,{tanchor:1,tmage:1}],[.25,2,{teel:2,tarcher:1}],[.3,2,{tpuffer:2}],[.4,3,{tshield:1,tpriest:1,tarcher:1}],[.4,2,{tanchor:1,tjelly:2}],[.55,2,{tpuffer:1,teel:2}],[.55,2,{tanchor:1,tpriest:1,tmage:1}],[.7,2,{tshield:2,tarcher:1,tmage:1}]],
  reward:{ xp:20500, gold:3900, shards:122, gear:5 },
  first:{ crystals:560, unlock:[], text:'王都的潮水退了' } });
const c10=D.STAGES.find(s=>s.id==='c10');if(c10)c10.first.text+='、第十一章';

const E=(k,n,scale,r,hp,dmg,spd,cost,xp,gold,o)=>{D.ENEMIES[k]=Object.assign({n,model:'sk_warrior',scale,r,hp,dmg,spd,ai:'k11',k11:k,cost,xp:+(xp*1.7).toFixed(1),gold,debris:'#4a7a7a'},o)};
E('tshield','王都盾衛',.74,.5,330,31,2.1,3,4,[5,8],{block11:1});
E('tarcher','王都弓手',.68,.42,190,34,2.3,2.4,3,[4,7],{bolt:'#8ffff0'});
E('tmage','潮汐法師',.66,.42,200,30,1.9,2.8,3,[4,8]);
E('tpriest','溺水祭司',.66,.42,230,26,2,3,4,[5,9],{bolt:'#9fe6ff'});
E('tjelly','電水母',.5,.45,170,29,1.7,2,2,[3,6],{swim:1,fly:.35,bolt:'#8ffff0'});
E('teel','深溝鰻人',.6,.42,185,33,3.5,2,2,[3,6],{swim:1});
E('tanchor','沉船水手',.78,.62,560,40,1.6,4.5,6,[7,11]);
E('tpuffer','毒刺河豚',.6,.55,290,30,2,3,3,[5,8],{swim:1,fly:.3,bolt:'#c8ff6a'});
D.ENEMIES.drownqueen={ n:'溺亡女王 · 瑪蕾娜', model:'sk_mage', scale:1.45, r:1.1, hp:9200, dmg:51, spd:2, ai:'boss', boss:1, gold:[230,280], tint:'#6ab8b0', bolt:'#6ad8ff', minion:'tjelly', debris:'#3a6a6a', moves:['trident','tide','pull','nova','trident','pull','summon'],
  phases:[.7,.4,.15], phase:'tides', phaseHint:'潮牆一道接一道，跑進缺口', quotes:['「城沉下去的時候，我還在等船。」','「你聽，潮水在唸每個人的名字。」','「……燈塔，還亮著嗎？」'] };

const R=D.RULES;R.tough.c11={hp:1.75,dmg:3.45};
R.drown={tok:2,tok2:3,late:.6,gap:.55};
D.THEMES.drown={ name:'淹沒的王都', kind:'dungeon', terr:1, fog:'#040b0f', torch:'#5affe6', torchCore:'#e0fffa', hemiSky:'#8ab8b8', hemiGround:'#0e1c20', sun:'#c8ecec', amb:.72, card:['#10303a','#071216','#6affea'],
  kit:{ tint:'#a8c8c8', banner:'banner_thin_white', obstacles:['pillar_decorated','halloween/coffin','pillar'], decor:['candle_triple','halloween/coffin','halloween/bone_A'] } };

const P=D.PAINT;Object.assign(P.chars,{tshield:{h:2.75},tarcher:{h:2.5},tmage:{h:2.55,run:'a'},tpriest:{h:2.6,run:'a'},tjelly:{h:2.4,float:1},teel:{h:2.3},tanchor:{h:3.2},tpuffer:{h:1.85,float:1},drownqueen:{h:6.0}});
P.themes.drown={open:1,ob:['kcol','kstat','kclam'],boss:'kcol',deco:['kbraz','kcoral','kweed','kbell','kchest','kweed','kcoral','kban','kstat']};
Object.assign(P.props,{kcol:{h:3.7,r:.62},kstat:{h:3.1,r:.55},ksarc:{h:1.9,r:.9},kclam:{h:2,r:.8,glow:'#8ffff0'},kcoral:{h:2.3,r:.75},kboat:{h:2.3,r:1},kbraz:{h:2.5,r:.55,glow:'#5affe6'},kweed:{h:2.4,r:.4},kchest:{h:1.7,r:.8},kbell:{h:2.2,r:.7},kban:{h:3.3,r:.35}});
Object.assign(P.bolts,{'#8ffff0':'bi','#c8ff6a':'bt'});P.bossFace.drownqueen='drownqueen';P.npc.osric='osric';

D.WORLD2.nodes.splice(5,0,{ id:'c11', x:22, y:24, icon:'tower' });D.WORLD2.road.push('c11');
D.NPCS.osric={ n:'燈塔守 奧茲里克', face:[128,260], col:'#8ffff0', where:'c11' };
D.QUESTS.push(
  { id:'q11a', npc:'osric', t:'退潮清單', type:'kill', k:['teel','tjelly'], st:'c11', n:80,
    say:'我守這座燈塔三百年了，船一艘都沒來，來的全是鰻魚。牠們會游泳，你不會，所以離水坑遠一點。',
    done:'海面乾淨多了。說不定今晚會有船。', reward:{ xp:6400, gold:4200 } },
  { id:'q11b', npc:'osric', t:'換班', type:'kill', k:['tshield','tarcher'], st:'c11', n:70,
    say:'城門的衛兵沒有接到換班的命令，就一直站到現在。盾牌擋得住前面，擋不住後面，這點三百年沒變過。',
    done:'他們終於下班了。我替他們簽了名。', reward:{ xp:6400, dust:240 } },
  { id:'q11c', npc:'osric', t:'斷了的錨', type:'elite', st:'c11', n:5,
    say:'沉船的水手還拖著錨，看到活的就想拉上船。躲到牆後面，錨勾不到你。',
    done:'錨放下了，船也就停了。', reward:{ xp:7000, shards:160 } },
  { id:'q11d', npc:'osric', t:'等船的人', type:'boss', st:'c11', n:1,
    say:'瑪蕾娜陛下那晚沒有走，她說要等最後一艘船。潮牆來的時候總會留一道縫，那是她留給船的，你就從那裡過去。',
    done:'她問燈塔還亮著嗎？我說亮著。一直都亮著。', reward:{ xp:9200, crystals:460 } },
  { id:'q11e', npc:'osric', t:'最後一班船', type:'clear', st:'c11', diff:'h', n:1,
    say:'潮水每年會回來一次，回來的時候會更急。你要是還有力氣，再幫我看一眼城裡的人。',
    done:'今天早上有一艘船靠岸。船上沒有人，但是燈是亮的。', reward:{ xp:9800, crystals:500 } });
const A=D.ACHIEVEMENTS;A.splice(A.findIndex(a=>a.id==='a_c10')+1,0,{ id:'a_c11', n:'擺渡最後一班', d:'首次通關第十一章', ev:'clear:c11', r:560 });
})(window.POF_DATA);
