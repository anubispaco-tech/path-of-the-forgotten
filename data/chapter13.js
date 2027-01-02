/* 第十三章「金紋神殿」（v1.58.0）：關卡、怪物、任務、主題。機制在 js/temple.js
 * 白色大理石神殿碎過一次，有人用金子把裂縫補起來；金子記得以前的禱告，亮起來就會射出光
 * packs：[最低深度, 權重, {怪:數量}, 最高深度] */
(function(D){'use strict';
const A=.25,B=.5,C=.74;
D.STAGES.splice(D.STAGES.findIndex(s=>s.id==='c12')+1,0,{ id:'c13', type:'main', cont:2, ch:'第十三章', name:'金紋神殿', theme:'temple', lv:46, req:'c12', few:.52,
  desc:'神殿碎過一次，有人用金子把它一塊一塊補回來。金線現在還亮著，像是還在聽誰禱告。',
  pool:[['zguard',3],['zowl',3],['zlion',2],['zeye',2],['zpriest',2],['zbell',2],['zmirror',2],['zscribe',2]], late:[['zlion',2]], elite:['zlion','zmirror','zguard'], boss:'seraph', solo:['zowl','zguard','zscribe'],
  packs:[[0,3,{zguard:1,zowl:1},A],[0,3,{zowl:2},A],[.06,2,{zguard:2},A],[.12,2,{zguard:1,zowl:2},A],
    [A,3,{zlion:1,zowl:1},B],[A,3,{zscribe:1,zguard:1},B],[A,2,{zbell:1,zowl:1},B],[.34,2,{zlion:1,zscribe:1},B],[.38,2,{zbell:1,zguard:1},B],
    [B,3,{zeye:1,zguard:1},C],[B,3,{zmirror:1,zowl:1},C],[.54,2,{zpriest:1,zguard:1},C],[.6,2,{zeye:1,zscribe:1},C],[.62,2,{zmirror:1,zbell:1},C],
    [C,3,{zpriest:1,zlion:1}],[C,2,{zeye:1,zowl:2}],[C,2,{zmirror:1,zscribe:1}],[C,2,{zbell:1,zguard:1,zowl:1}],[.85,2,{zlion:1,zpriest:1,zguard:1}]],
  reward:{ xp:27500, gold:4900, shards:150, gear:5 },
  first:{ crystals:640, unlock:[], text:'神殿的金線安靜下來了' } });
const c12=D.STAGES.find(s=>s.id==='c12');if(c12)c12.first.text+='、第十三章';

const E=(k,n,scale,r,hp,dmg,spd,cost,xp,gold,o)=>{D.ENEMIES[k]=Object.assign({n,model:'sk_warrior',scale,r,hp,dmg,spd,ai:'k11',k11:k,cost,xp:+(xp*1.7).toFixed(1),gold,debris:'#e8dcc0'},o)};
E('zguard','金面衛士',.72,.48,340,36,2.2,3,4,[5,9]);
E('zowl','石鴞',.58,.42,190,33,2.8,2.2,2,[4,7],{fly:.5});
E('zlion','鎮殿石獅',.8,.62,520,42,2.2,4.4,6,[7,11],{debris:'#f0e6d0'});
E('zeye','懸空之眼',.66,.46,280,36,1.7,3,4,[6,10],{fly:.35,debris:'#ffd86a'});
E('zpriest','持燈主教',.7,.44,260,34,1.8,3,4,[6,10]);
E('zbell','背鐘人',.7,.5,330,33,1.9,3,4,[6,9],{debris:'#d8a83a'});
E('zmirror','鏡盾騎士',.74,.52,380,38,1.8,3.6,5,[6,10],{block11:1});
E('zscribe','抄經人',.66,.42,220,33,2,2.6,3,[5,8]);
D.ENEMIES.seraph={ n:'修補天使 · 瑟拉芬', model:'sk_mage', scale:1.5, r:1.1, hp:10800, dmg:58, spd:2.3, ai:'boss', boss:1, gold:[270,330], tint:'#f0e6d0', bolt:'#ffd04a', minion:'zowl', debris:'#f0e6d0', moves:['glaive','halo','suns','cross','inlay','glaive','nova'],
  phases:[.72,.46,.2], phase:'repair', phaseHint:'整間神殿的金線會一起亮：看清楚哪一條沒有亮，站過去', quotes:['「裂開就補。裂開就補。」','「你看，這裡本來是我的手。」','「補到最後……還剩下多少是我？」'] };

const R=D.RULES;R.tough.c13={hp:1.5,dmg:6.2};
/* 金紋：calm 間隔、warn 亮起到發射、on 光柱停留、dmg 每次扣最大生命比例、edmg 怪物也會被燒到、w 判定寬 */
R.temple={calm:2.5,warn:1.25,on:.42,dmg:.1,edmg:.07,w:1,late:.72};
D.THEMES.temple={ name:'金紋神殿', kind:'dungeon', terr:1, fog:'#0c0f12', torch:'#ffd27a', torchCore:'#fff6dc', hemiSky:'#dcd8cc', hemiGround:'#26221a', sun:'#fff4dc', amb:.84, card:['#3a3220','#100e0a','#ffdc8a'],
  kit:{ tint:'#e0d6c0', banner:'banner_thin_white', obstacles:['pillar_decorated','halloween/coffin','pillar'], decor:['candle_triple','halloween/coffin','halloween/bone_A'] } };

const P=D.PAINT;Object.assign(P.chars,{zguard:{h:2.6},zowl:{h:1.6,float:1},zlion:{h:2.55},zeye:{h:1.95,float:1},zpriest:{h:2.95},zbell:{h:2.6},zmirror:{h:2.75},zscribe:{h:2.5},seraph:{h:5.5}});
P.themes.temple={open:1,ob:['zcol','zcolb','zang'],boss:'zcol',deco:['zrub','zcol','zurn','zhead','zcand','zbraz','zcolb','zsun','zang','zrub']};
Object.assign(P.props,{zang:{h:3,r:.75},zcol:{h:3.7,r:.5},zcolb:{h:2.7,r:.65},zurn:{h:2.2,r:.6},zcand:{h:2.7,r:.3,glow:'#ffc46a'},zaltar:{h:2,r:1},zhead:{h:2.1,r:.9},zbraz:{h:2.1,r:.6,glow:'#ffa04a'},zchest:{h:1.7,r:.8},zbook:{h:2,r:.5},zrub:{h:1.7,r:.9},zsun:{h:3.1,r:.3}});
P.bossFace.seraph='seraph';P.npc.fabio='fabio';

D.WORLD2.nodes.splice(7,0,{ id:'c13', x:44, y:41, icon:'runes' });D.WORLD2.road.push('c13');
D.NPCS.fabio={ n:'補金匠 法比歐', face:[128,260], col:'#ffd88a', where:'c13' };
D.QUESTS.push(
  { id:'q13a', npc:'fabio', t:'補一下就好', type:'kill', k:['zguard','zowl'], st:'c13', n:80,
    say:'小心腳下！那是我補的。地上的金線亮起來的時候不要站在上面，它會很大聲地禱告。說是禱告，其實是光柱。',
    done:'謝謝。你踩過的地方我等一下再補。', reward:{ xp:8000, gold:5200 } },
  { id:'q13b', npc:'fabio', t:'獅子不吃魚', type:'kill', k:['zlion','zbell'], st:'c13', n:60,
    say:'門口的石獅本來是一對，後來我把兩隻的碎片混在一起補，現在牠們都覺得自己是另外一隻。脾氣很差。',
    done:'牠們安靜了。我下次會先編號。', reward:{ xp:8000, dust:280 } },
  { id:'q13c', npc:'fabio', t:'誰在看我', type:'kill', k:['zeye','zmirror','zscribe'], st:'c13', n:70,
    say:'那顆眼睛不是我補的，我補的是它旁邊的圈圈。還有鏡子，鏡子會把光折到奇怪的地方，你看線就知道它要照哪裡。',
    done:'終於沒有人盯著我工作了。', reward:{ xp:8000, shards:200 } },
  { id:'q13d', npc:'fabio', t:'還剩下多少', type:'boss', st:'c13', n:1,
    say:'瑟拉芬是這裡最早裂開的。每裂一次，我就補一次，補了三百年。有一天祂問我，現在這個，還算是祂嗎？我說我去拿金子，就沒有回去了。',
    done:'祂散掉的時候，裡面還有一小塊沒有補過的白石頭。我收起來了，那塊是祂。', reward:{ xp:11200, crystals:520 } },
  { id:'q13e', npc:'fabio', t:'最後一罐金漆', type:'clear', st:'c13', diff:'h', n:1,
    say:'我還剩一罐金漆。想了很久，這次我不補神殿，我想補自己。你再進去一次，幫我把刷子撿回來。',
    done:'你看，這顆是金牙。好看吧？我練習了三百年。', reward:{ xp:11800, crystals:560 } });
const Ac=D.ACHIEVEMENTS;Ac.splice(Ac.findIndex(a=>a.id==='a_c12')+1,0,{ id:'a_c13', n:'裂縫裡的光', d:'首次通關第十三章', ev:'clear:c13', r:640 });
})(window.POF_DATA);
