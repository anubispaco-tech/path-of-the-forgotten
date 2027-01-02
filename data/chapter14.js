/* 第十四章「虛空祭壇」（v1.59.0）：關卡、怪物、任務、主題。機制在 js/rift.js
 * 祭壇碎成好幾塊漂在虛空裡，石板會裂開、掉下去、再飄回來；下面有東西在看
 * packs：[最低深度, 權重, {怪:數量}, 最高深度] */
(function(D){'use strict';
const A=.25,B=.5,C=.74;
D.STAGES.splice(D.STAGES.findIndex(s=>s.id==='c13')+1,0,{ id:'c14', type:'main', cont:2, ch:'第十四章', name:'虛空祭壇', theme:'rift', lv:50, req:'c13', few:.52,
  desc:'祭壇碎成好幾塊，漂在什麼都沒有的地方。石板會掉下去，過一會兒又飄回來。別往下看，下面有東西也在看你。',
  pool:[['rcult',3],['rmaw',3],['rtent',2],['reye',2],['rdrake',2],['rbrute',2],['rface',2],['rpod',2]], late:[['rdrake',2]], elite:['rbrute','rface','rdrake'], boss:'sleepless', solo:['rmaw','rcult','reye'],
  packs:[[0,3,{rcult:1,rmaw:1},A],[0,3,{rmaw:2},A],[.06,2,{rcult:2},A],[.12,2,{rtent:1,rmaw:1},A],
    [A,3,{rtent:1,rcult:1},B],[A,3,{reye:1,rmaw:1},B],[A,2,{rface:1,rcult:1},B],[.34,2,{rtent:1,reye:1},B],[.38,2,{rface:1,rmaw:1},B],
    [B,3,{rbrute:1,rcult:1},C],[B,3,{rpod:1,rmaw:1},C],[.54,2,{rdrake:1,rmaw:1},C],[.6,2,{rpod:1,rtent:1},C],[.62,2,{rbrute:1,reye:1},C],
    [C,3,{rdrake:1,rface:1}],[C,2,{rbrute:1,rpod:1}],[C,2,{rdrake:1,rtent:1}],[C,2,{reye:1,rface:1,rmaw:1}],[.85,2,{rdrake:1,rbrute:1,rcult:1}]],
  reward:{ xp:30500, gold:5400, shards:165, gear:5 },
  first:{ crystals:680, unlock:[], text:'那顆眼睛終於閉上了' } });
const c13=D.STAGES.find(s=>s.id==='c13');if(c13)c13.first.text+='，解鎖第十四章';

const E=(k,n,scale,r,hp,dmg,spd,cost,xp,gold,o)=>{D.ENEMIES[k]=Object.assign({n,model:'sk_warrior',scale,r,hp,dmg,spd,ai:'k11',k11:k,cost,xp:+(xp*1.7).toFixed(1),gold,debris:'#6a4a9a'},o)};
E('rcult','深淵信徒',.68,.44,260,35,2,2.8,4,[6,10],{debris:'#e8dcc0'});
E('rmaw','爬行巨口',.62,.5,250,36,2.9,2.4,3,[5,8]);
E('rtent','裂隙觸手',.8,.5,360,40,0,3.4,4,[6,10],{swim:1});
E('reye','千目球',.66,.5,290,36,1.8,3,4,[6,10],{fly:.35,swim:1});
E('rdrake','虛空幼龍',.76,.55,380,39,2.6,4,5,[7,11],{fly:.5,swim:1});
E('rbrute','縫合巨怪',.86,.64,560,44,1.9,4.6,6,[8,12],{debris:'#e8dcc0'});
E('rface','無面騎士',.72,.46,360,40,2.3,3.6,5,[7,11]);
E('rpod','夢魘水母',.68,.48,270,35,1.5,3,4,[6,10],{fly:.45,swim:1});
D.ENEMIES.sleepless={ n:'無眠祭司 · 伊格索恩', model:'sk_mage', scale:1.5, r:1.1, hp:11600, dmg:60, spd:2.1, ai:'boss', boss:1, swim:1, gold:[290,350], tint:'#8a6ad0', bolt:'#b45aff', minion:'rmaw', debris:'#5a3a8a', moves:['tents','orbs','collapse','gaze','drake','tents','nova'],
  phases:[.72,.46,.2], phase:'sink', phaseHint:'石板會整片掉下去：站到沒有裂開的那幾塊上', quotes:['「我已經……很久沒有閉眼了。」','「它在看。所以我也得看。」','「讓我睡一下。拜託。」'] };

const R=D.RULES;R.tough.c14={hp:1.45,dmg:7.4};
/* 崩落：calm 間隔、warn 裂開到掉落、life 洞存在多久、rise 飄回來、dmg 踩空扣最大生命比例、edmg 怪物掉下去受的傷 */
R.rift={calm:2,warn:1.5,life:4.2,rise:.7,dmg:.13,edmg:.4,late:.7};
D.THEMES.rift={ name:'虛空祭壇', kind:'dungeon', terr:1, fog:'#07050d', torch:'#b46aff', torchCore:'#f0dcff', hemiSky:'#c6c4d8', hemiGround:'#14101e', sun:'#dcd6ec', amb:.8, card:['#2c2044','#0a0712','#d4b0ff'],
  kit:{ tint:'#b6b2c6', banner:'banner_thin_blue', obstacles:['pillar_decorated','halloween/coffin','pillar'], decor:['candle_triple','halloween/coffin','halloween/bone_A'] } };

const P=D.PAINT;Object.assign(P.chars,{rcult:{h:2.5},rmaw:{h:1.75},rtent:{h:2.9},reye:{h:2.1,float:1},rdrake:{h:2.3,float:1},rbrute:{h:2.95},rface:{h:2.6},rpod:{h:2.3,float:1},sleepless:{h:5.7}});
P.themes.rift={open:1,ob:['robel','robelb','rstat'],boss:'robel',deco:['rrub','robel','rbowl','rskull','rbraz','rtcol','robelb','rcoral','rstat','rring','raltar']};
Object.assign(P.props,{robel:{h:3.8,r:.55},robelb:{h:2.6,r:.7},rstat:{h:3,r:.75},rcoral:{h:2.3,r:.7,glow:'#b45aff'},rbraz:{h:2.9,r:.3,glow:'#b45aff'},raltar:{h:2,r:1},rtcol:{h:3.5,r:.5},rbowl:{h:1.7,r:.8},rchest:{h:1.7,r:.8},rring:{h:2.5,r:.8,glow:'#a05aff'},rrub:{h:1.9,r:.9,glow:'#a05aff'},rskull:{h:1.9,r:.9}});
P.bossFace.sleepless='sleepless';P.npc.ocho='ocho';

D.WORLD2.nodes.splice(8,0,{ id:'c14', x:43, y:12, icon:'runes' });D.WORLD2.road.push('c14');
D.NPCS.ocho={ n:'配鏡師 歐可', face:[128,260], col:'#d4b0ff', where:'c14' };
D.QUESTS.push(
  { id:'q14a', npc:'ocho', t:'先測視力', type:'kill', k:['rcult','rmaw'], st:'c14', n:80,
    say:'歡迎光臨！先看腳下：石板有紫色裂縫就是要掉了，趕快換一塊。看不清楚？那你更需要我。這副多少度……先把外面那些吵鬧的客人請走。',
    done:'安靜多了。你的左眼窩比右眼窩深一點，我記下來了。', reward:{ xp:8800, gold:5800 } },
  { id:'q14b', npc:'ocho', t:'鏡片尺寸不合', type:'kill', k:['reye','rtent'], st:'c14', n:60,
    say:'那種球，一顆身上有二十三隻眼睛，每一隻度數都不一樣。我配到第七隻的時候它就想把我吃掉。沒有耐心的客人最難做。',
    done:'二十三片鏡片，退貨。', reward:{ xp:8800, dust:310 } },
  { id:'q14c', npc:'ocho', t:'遠視的龍', type:'kill', k:['rdrake','rface','rpod'], st:'c14', n:70,
    say:'小龍都是遠視，近的東西看不見，所以才一直往你臉上噴火。無面的那位最省錢，他沒有臉，鏡架掛不住。',
    done:'可以休息一下了。我是說你，我沒有眼皮。', reward:{ xp:8800, shards:220 } },
  { id:'q14d', npc:'ocho', t:'最大的那顆眼睛', type:'boss', st:'c14', n:1,
    say:'祭司以前是個普通人，負責看守下面那個東西。規定是不能眨眼，他就真的沒有眨過。後來他的臉慢慢只剩下一隻眼睛。我幫他做過一副眼罩，他說他不敢戴。',
    done:'你把眼罩給他戴上了？……謝謝你。他等這一覺等很久了。', reward:{ xp:12300, crystals:560 } },
  { id:'q14e', npc:'ocho', t:'換你看著', type:'clear', st:'c14', diff:'h', n:1,
    say:'祭司睡了，總要有人看著下面。我想過了，我有四十幾副眼鏡，最適合這份工作。你再進去一次，幫我把椅子搬到祭壇旁邊。',
    done:'視野不錯。它也在看我，我跟它說它近視三百度，它好像很在意。', reward:{ xp:13000, crystals:600 } });
const Ac=D.ACHIEVEMENTS;Ac.splice(Ac.findIndex(a=>a.id==='a_c13')+1,0,{ id:'a_c14', n:'睡吧', d:'首次通關第十四章', ev:'clear:c14', r:680 });
})(window.POF_DATA);
