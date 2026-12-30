/* 被遺忘者之路 · 無盡模式的地區設定（v1.18.0）。snow＝無盡雪原（沿用原本的值）、lava＝熔岩火山
 * 新增地區：照 lava 的欄位加一組，美術放 assets/paint，程式在 js/endless5.js */
'use strict';
(function(D){const E=D.EN,big={heavy:1};
Object.assign(E.mobs,{
  ashskel:{ai:'chase',hp:17,dmg:8,spd:2.35,r:.42,xp:1},
  lavahound:{ai:'dash',hp:24,dmg:11,spd:3.0,r:.5,xp:2,trail:1},
  ashbat:{ai:'chase',hp:13,dmg:7,spd:3.3,r:.42,xp:1,fly:1,weave:1},
  magslime:{ai:'chase',hp:34,dmg:10,spd:1.9,r:.5,xp:2,pool:1},
  firecult:{ai:'shoot',hp:24,dmg:10,spd:2.0,r:.42,xp:3},
  lavaimp:{ai:'lob',hp:28,dmg:12,spd:2.1,r:.42,xp:3,lobPool:1},
  obsknight:Object.assign({ai:'chase',hp:70,dmg:15,spd:1.6,r:.55,xp:4},big),
  maggolem:Object.assign({ai:'slam',hp:160,dmg:21,spd:1.45,r:.78,xp:9,pool:1.5},big)});
const S=[['ashskel',5],['ashbat',3]],w=(...a)=>a;
E.regions={
  snow:{n:'無盡雪原',s:'雪原',ic:'snow',d:'冰天雪地，怪群從四面八方湧來。',tex:'snowprops',floor:'floor_frost',bgm:'snow',mid:'暴風雪來襲',win:'雪原平靜了',lose:'倒在雪原',won:'撐過雪原！',sum:['icemin','frostghost','bonehound'],hunt:['iceguard','golem','stargoyle'],
    chars:['icemin','bonehound','frostghost','iceguard','courtnec','stargoyle','hexer','golem','goblin','minion'],deco:E.deco.slice(),waves:E.waves,pool:E.boss.pool.slice(),bg:'#070912'},
  lava:{n:'熔岩火山',s:'火山',ic:'meteor',d:'地面會噴發、留下岩漿池。別踩進去，但可以把怪引過去一起炸。',tex:'vprops',floor:'floor_volcano',bgm:'lava',mid:'火山甦醒',win:'火山沉睡了',lose:'葬身火山',won:'征服火山！',sum:['ashskel','ashbat','lavahound'],hunt:['obsknight','maggolem','lavahound'],
    chars:['ashskel','lavahound','ashbat','magslime','firecult','lavaimp','obsknight','maggolem','goblin'],
    deco:[['basalt',4],['vspire',3],['burnt',3.6],['obsid',3],['vent',1.6],['lavarock',2.6],['skulls',1.8],['vribs',1.4],['varch',.7],['vbraz',1.2],['vstatue',.8],['vsword',1]],
    waves:[w(['ashskel',1]),w(['ashskel',5],['lavahound',2]),w(...S,['lavahound',2]),w(['ashskel',4],['ashbat',3],['magslime',2],['firecult',1]),w(...S),
      w(['lavahound',4],['magslime',2],['firecult',1.6],['ashbat',3]),w(['ashskel',4],['ashbat',3],['lavaimp',1.3],['obsknight',1.4]),w(['ashbat',3],['firecult',1.8],['lavaimp',1.4],['maggolem',.6],['ashskel',4]),w(['lavahound',3],['magslime',3],['obsknight',2],['lavaimp',1.6],['maggolem',.8]),
      w(...S,['magslime',2]),w(['lavahound',4],['ashbat',4],['firecult',2]),w(['obsknight',3],['lavaimp',1.8],['magslime',3],['maggolem',.8]),w(['ashbat',5],['lavahound',3],['lavaimp',1.8]),w(['maggolem',1.4],['obsknight',2.4],['firecult',2.2],['ashskel',4]),
      w(['ashbat',5],['lavahound',4]),w(['maggolem',1.6],['magslime',4],['lavaimp',2],['firecult',2]),w(['obsknight',3],['lavahound',4],['firecult',2.4],['ashbat',3]),w(['maggolem',2],['lavaimp',2.4],['ashbat',4],['obsknight',2]),w(['maggolem',2],['lavahound',4],['firecult',2.6],['magslime',3],['lavaimp',2]),w(['obsknight',2],['ashbat',4],['lavahound',3],['maggolem',1])],
    pool:['magmaking','salamander','demonR'],last:'magmaking',k:[1.28,1.25],bg:'#0c0605'}};
Object.assign(E.decoC,{basalt:{r:.95,h:3.4},vspire:{r:1.0,h:5.4,glow:'#ff7a2a'},burnt:{r:.42,h:5.2},obsid:{r:.75,h:3.2},vent:{r:1.15,h:2.7,glow:'#ff7a2a'},lavarock:{r:.95,h:2.7,glow:'#ff6a1a'},skulls:{r:.75,h:1.9,glow:'#ff8a3a'},vribs:{r:1.2,h:2.9},varch:{r:.6,h:5.4,glow:'#ff7a2a'},vbraz:{r:.4,h:3.1,glow:'#ffa04a'},vstatue:{r:.8,h:4.6},vsword:{r:.45,h:3.4}});
Object.assign(E.moves,{magmaking:['quakes','erupt','cross','meteor','summon'],salamander:['breath','charge','erupt','ring'],demonR:['fan','circles','leap','spiral']});
Object.assign(D.ENEMIES,{magmaking:{n:'熔岩之王 · 伊格納斯',boss:1},salamander:{n:'熔心巨蜥 · 薩拉曼',boss:1}});
})(window.POF_DATA);
