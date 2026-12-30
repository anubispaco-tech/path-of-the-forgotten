/* 被遺忘者之路 · 亡者沙漠、王之試煉與遠征的設定（v1.20.0）。美術 tools/build_desert.py，程式 js/endless6.js */
'use strict';
(function(D){const E=D.EN,big={heavy:1},w=(...a)=>a;
Object.assign(E.mobs,{
  scarab:{ai:'chase',hp:15,dmg:8,spd:2.8,r:.42,xp:1},
  mummy:{ai:'chase',hp:34,dmg:11,spd:1.95,r:.45,xp:2,rise:.3},            // 倒下後有機會再爬起來一次
  jackal:{ai:'dash',hp:24,dmg:11,spd:3.1,r:.48,xp:2},
  dustdevil:{ai:'chase',hp:26,dmg:9,spd:2.7,r:.45,xp:2,fly:1,weave:1,suck:1}, // 靠近會把你往中心拉
  sandpriest:{ai:'shoot',hp:24,dmg:10,spd:2.0,r:.42,xp:3},
  sunseer:{ai:'lob',hp:29,dmg:12,spd:2.0,r:.42,xp:3},
  blackscarab:Object.assign({ai:'dash',hp:74,dmg:15,spd:1.9,r:.62,xp:4},big),
  tombguard:Object.assign({ai:'chase',hp:62,dmg:14,spd:2.0,r:.55,xp:4,block:.4},big),   // 舉盾：正面受到的傷害減少 40%
  sandgolem:Object.assign({ai:'slam',hp:165,dmg:21,spd:1.45,r:.78,xp:9},big),
  royalguard:Object.assign({ai:'chase',hp:60,dmg:14,spd:1.9,r:.55,xp:4},big),
  banshee:{ai:'chase',hp:26,dmg:10,spd:3.0,r:.42,xp:2,fly:1,weave:1},
  headsman:Object.assign({ai:'slam',hp:150,dmg:20,spd:1.6,r:.72,xp:9},big)});
Object.assign(E.regions,{
  desert:{n:'亡者沙漠',s:'沙漠',ic:'s_sun',d:'流沙會把你拖進去，沙塵暴來時幾乎看不見。流沙也拖得住怪，引牠們進去一起打。',tex:'dsprops',floor:'floor_desert',bgm:'desert',mid:'沙海甦醒',win:'沙漠安靜了',lose:'埋骨沙漠',won:'走出沙漠！',sum:['scarab','mummy','jackal'],hunt:['tombguard','sandgolem','blackscarab'],k:[1.22,1.1],
    chars:['scarab','mummy','jackal','dustdevil','sandpriest','sunseer','blackscarab','tombguard','sandgolem','goblin'],
    deco:[['drock',3.4],['dtree',2.6],['dcol',2.8],['dobel',1.5],['dribs',2.2],['dskull',1.8],['dhead',1.2],['darch',.8],['dtomb',1.8],['dsarco',1.6],['dbraz',1.3],['dbust',.9],['dking',.6],['dcrate',1.1],['dgold',.5]],
    waves:[w(['scarab',1]),w(['scarab',5],['jackal',2]),w(['scarab',5],['mummy',2.4],['jackal',2]),w(['scarab',4],['mummy',2],['dustdevil',2],['sandpriest',1]),w(['scarab',6],['jackal',2]),
      w(['mummy',4],['dustdevil',2.4],['sandpriest',1.6],['scarab',3]),w(['jackal',4],['sunseer',1.3],['blackscarab',.8],['tombguard',.8],['scarab',3]),w(['mummy',4],['sandpriest',1.8],['sunseer',1.2],['sandgolem',.6]),w(['dustdevil',4],['blackscarab',2],['scarab',4],['sandgolem',.7]),
      w(['scarab',6],['mummy',3]),w(['jackal',5],['dustdevil',3],['sandpriest',2]),w(['blackscarab',1.4],['tombguard',2],['sunseer',1.8],['mummy',3],['sandgolem',.8]),w(['scarab',7],['jackal',4],['sandpriest',1.8]),w(['sandgolem',1.4],['mummy',4],['dustdevil',2.4],['sunseer',2]),
      w(['scarab',6],['jackal',4]),w(['blackscarab',3.4],['dustdevil',4],['sandpriest',2]),w(['mummy',3],['tombguard',2.4],['sandgolem',1.6],['sunseer',2.4]),w(['jackal',5],['blackscarab',3],['sandpriest',2.4],['scarab',4]),w(['sandgolem',2],['dustdevil',4],['mummy',4],['sunseer',2.4],['sandpriest',2]),w(['mummy',3],['tombguard',1.6],['scarab',5],['jackal',3],['sandgolem',1])],
    pool:['pharaoh','scarabqueen','sandwyrm'],last:'pharaoh',bg:'#0e0903'},
  throne:{hid:1,n:'王之試煉',s:'王座',ic:'crown',d:'',tex:'thprops',floor:'floor_throne',bgm:'epicf',mid:'',win:'萬墓之主倒下',lose:'倒在王座前',won:'遠征完成！',sum:['bonehound','banshee','royalguard'],hunt:['royalguard'],k:[1.42,1.36],
    chars:['bonehound','royalguard','banshee','courtnec','headsman','goblin'],
    deco:[['tpil',3],['tking',1.6],['tbanner',2.4],['tbraz',2.4],['tarmor',1.8],['tcoffin',2.2],['tthrone',.6],['tcrowns',1],['tbones',2.4]],
    waves:[w(['bonehound',4],['royalguard',2]),w(['banshee',4],['courtnec',1.4],['bonehound',3]),w(['royalguard',3],['headsman',.8],['banshee',3]),w(['royalguard',3],['headsman',1],['courtnec',1.6],['banshee',3])],
    pool:['tombking'],bg:'#070509'}});
Object.assign(E.decoC,{dcol:{r:.5,h:5.2},dobel:{r:.8,h:6,glow:'#ffd070'},dbust:{r:.6,h:4.2},dsarco:{r:1,h:2.5},dtomb:{r:.7,h:2.9},dbraz:{r:.5,h:3,glow:'#5ac8ff'},dcrate:{r:.9,h:2.5},dribs:{r:1.2,h:3.3},dskull:{r:.75,h:2.1,glow:'#ffb04a'},dhead:{r:1.2,h:3.2},darch:{r:.7,h:5.8},dking:{r:.9,h:6.2},dtree:{r:.45,h:4.6},drock:{r:.95,h:2.3},dgold:{r:.6,h:1.5,glow:'#ffd04a'},
  tpil:{r:.7,h:5.4,glow:'#6aff8a'},tking:{r:.9,h:6},tbanner:{r:.4,h:4.6},tbraz:{r:.55,h:3.2,glow:'#6aff8a'},tarmor:{r:.6,h:3.6},tcoffin:{r:1,h:2.5},tthrone:{r:.9,h:4},tcrowns:{r:.7,h:1.8,glow:'#ffd04a'},tbones:{r:.8,h:2}});
Object.assign(E.moves,{pharaoh:['sunspin','sinks','fan','summon'],scarabqueen:['burrow','charge','summon','ring','burrow'],sandwyrm:['breath','gale','spiral','meteor'],tombking:['fan','cross','summon','charge']});
/* 萬墓之主的三個階段：血量掉到門檻就換一套招式 */
E.kingP=[[1,['fan','cross','summon','charge']],[.66,['quakes','sunspin','breath','burrow']],[.33,['gale','erupt','sinks','spiral','cross','meteor']]];
Object.assign(D.ENEMIES,{scarabqueen:{n:'聖甲蟲女王 · 涅芙塔',boss:1},sandwyrm:{n:'沙海骸龍 · 塞提拉',boss:1},tombking:{n:'萬墓之主 · 索爾維恩',boss:1}});
/* 遠征：每個場景 12 波（對應單一場景模式的哪幾波），之後昇華 */
E.trek={rg:['snow','lava','desert','throne'],w:[1,2,3,4,5,6,8,10,12,14,17,20],xp:1.5,hp:30,dm:.18,lv:3,ember:.25,rev:.6,sec:[24,26,28,46],   // sec：王之試煉每隻首領大約要打幾秒（依你對前一隻的輸出推算）
  foe:[[.85,.85],[.95,.95],[1.22,1.26],[1.1,1.28]],      // 各場景的怪物血量、傷害倍率
  fin:[['warden','wyrm','inquis','stardragon'],['magmaking','salamander','demonR'],['pharaoh','scarabqueen','sandwyrm'],['tombking']]};
})(window.POF_DATA);
