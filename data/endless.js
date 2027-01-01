/* 被遺忘者之路 · 無邊際模式的數值（v1.11.0 試玩版）
 * 從零開始：不吃帳號等級、裝備、天賦。技能與裝備只在這一局有效。
 * 想調難度先看 rule 與 waves；技能數值在 skills */
'use strict';
(function(D){
D.EN={
  rule:{
    waveT:35,          // 每波秒數
    goal:10,           // 試玩版的通關波數（正式版 20）
    schoolAt:3, ultAt:7, bossEvery:5,
    cap:90,            // 同時怪物上限
    hp:120, atk:10, spd:4.7, cd:.8, pick:2.7,
    dash:{cd:3,len:4.2,t:.17,inv:.38},
    hpK:[.33,.062],    // 怪物血量：1 + a(w-1) + b(w-1)^2
    dmgK:.17,          // 怪物傷害每波 +17%
    alive:w=>Math.min(90,13+w*5.2),   // 場上目標數量
    xp:l=>Math.round(2+l*2.9+l*l*.2),
    slots:5            // 派別技能最多帶 5 種，逼出取捨
  },
  /* 雪原的怪：ai 行為、hp/dmg/spd/xp 是第 1 波的基礎值 */
  mobs:{
    icemin:{ai:'chase',hp:16,dmg:8,spd:2.3,r:.42,xp:1},
    bonehound:{ai:'dash',hp:20,dmg:10,spd:3.0,r:.45,xp:2,col:'#ff7a5a'},
    frostghost:{ai:'chase',hp:13,dmg:7,spd:3.1,r:.4,xp:1,fly:1},
    iceguard:{ai:'chase',hp:62,dmg:14,spd:1.6,r:.55,xp:4,heavy:1},
    courtnec:{ai:'shoot',hp:24,dmg:10,spd:2.0,r:.42,xp:3},
    stargoyle:{ai:'dash',hp:26,dmg:12,spd:3.4,r:.42,xp:2,fly:1},
    hexer:{ai:'lob',hp:30,dmg:13,spd:1.9,r:.45,xp:3},
    golem:{ai:'slam',hp:150,dmg:20,spd:1.5,r:.75,xp:9,heavy:1},
    goblin:{ai:'flee',hp:90,dmg:0,spd:4.0,r:.42,xp:6}
  },
  waves:[
    [['icemin',1]],
    [['icemin',5],['bonehound',2]],
    [['icemin',5],['bonehound',2],['frostghost',3]],
    [['icemin',4],['frostghost',3],['iceguard',1.3],['courtnec',1]],
    [['icemin',5],['frostghost',3]],
    [['bonehound',4],['iceguard',1.6],['courtnec',1.6],['frostghost',3]],
    [['icemin',4],['stargoyle',3],['hexer',1.2],['iceguard',1.4]],
    [['stargoyle',3],['courtnec',1.8],['hexer',1.3],['golem',.6],['icemin',4]],
    [['bonehound',3],['stargoyle',3],['iceguard',2],['hexer',1.5],['golem',.8],['courtnec',1.6]],
    [['frostghost',4],['stargoyle',2],['icemin',4]]
  ],
  boss:{hp:1150,dmg:18,pool:['wyrm','warden','stardragon','inquis','boneking']},
  /* 首領會用的招式（開闊地形專用） */
  moves:{wyrm:['fan','circles','leap','summon'],warden:['charge','ring','circles','summon'],stardragon:['spiral','meteor','cross','circles'],inquis:['cross','circles','spiral','ring'],boneking:['fan','ring','summon','meteor']},
  classes:{
    mage:{n:'法師',d:'遠程施法，靠火或冰決定打法',c:'#8fb8ff',on:1,look:{robe:'d',head:'hat0',weap:'staff0',back:''},schools:['fire','frost']},
    paladin:{n:'聖騎士',d:'審判／守護',c:'#ffd98a'},
    necro:{n:'死靈法師',d:'召喚／瘟疫',c:'#9dff6a'},
    ranger:{n:'遊俠',d:'箭雨／影刃',c:'#c8a2ff'}
  },
  schools:{
    fire:{n:'火焰',c:'#ff8a3a',pal:'fire',st:1,bolt:'bf',ic:'fire',d:'爆炸與燃燒，成片清怪。站位激進，越密集越強。',look:{robe:'0_1',head:'hat1',weap:'staff1'},basic:'fbolt',ult:['comet','avatar']},
    frost:{n:'寒冰',c:'#7fd0ff',pal:'ice',st:2,bolt:'bi',ic:'frost',d:'減速、凍結、碎裂。控制戰場，安全但要看時機。',look:{robe:'2_1',head:'hat1',weap:'staff1'},basic:'ibolt',ult:['zero','orb']}
  },
  /* t：skill 派別技能、ult 奧義、com 共通被動。d(l) 說明 */
  skills:{
    fbolt:{s:'fire',n:'火球術',ic:'s_fbolt',max:5,d:l=>`基本攻擊變成火球，命中爆炸並點燃（傷害 ${100+l*25}%）`},
    ring:{s:'fire',n:'烈焰環',ic:'s_ring',max:5,d:l=>`每 ${(4.9-l*.4).toFixed(1)} 秒在身邊炸開一圈火焰，並擊退敵人`},
    scorch:{s:'fire',n:'焦土',ic:'s_scorch',max:5,d:l=>`在怪最密的地方點燃地面 4 秒，範圍 ${(1.7+l*.18).toFixed(1)}`},
    rain:{s:'fire',n:'流星雨',ic:'s_rain',max:5,d:l=>`每 3.6 秒落下 ${2+l} 顆火流星`},
    orbs:{s:'fire',n:'環繞火球',ic:'s_orbs',max:5,d:l=>`${1+l} 顆火球繞著你轉，碰到就燒`},
    ignite:{s:'fire',n:'引爆',ic:'s_ignite',max:5,d:l=>`燃燒中的敵人死亡時爆炸（傷害 ${50+l*25}%），會連鎖`},
    breath:{s:'fire',n:'龍息',ic:'s_breath',max:5,d:l=>`每 3.2 秒朝最近的敵人噴出 ${7+l*2} 道火舌，可穿透`},
    comet:{s:'fire',ult:1,n:'奧義 · 天隕',ic:'s_comet',max:1,d:()=>'每 9 秒召喚巨型隕石砸向怪群，範圍極大'},
    avatar:{s:'fire',ult:1,n:'奧義 · 焚身',ic:'s_avatar',max:1,d:()=>'全身燃燒：身邊敵人持續受傷，移速 +12%，衝刺時引爆'},
    ibolt:{s:'frost',n:'寒冰箭',ic:'s_ibolt',max:5,d:l=>`基本攻擊變成冰箭，減速並穿透 ${1+Math.floor(l/2)+1} 個敵人`},
    nova:{s:'frost',n:'冰霜新星',ic:'s_nova',max:5,d:l=>`每 5 秒凍結周圍敵人 ${(1.1+l*.15).toFixed(1)} 秒`},
    bliz:{s:'frost',n:'暴風雪',ic:'s_bliz',max:5,d:l=>`在怪最密的地方降下暴風雪 ${(4+l*.3).toFixed(1)} 秒，減速 50%`},
    lance:{s:'frost',n:'冰槍術',ic:'s_lance',max:5,d:l=>`每 2.8 秒射出 ${1+Math.floor(l/2)} 支冰槍貫穿全場，對凍結的敵人兩倍傷害`},
    ward:{s:'frost',n:'寒冰護盾',ic:'s_ward',max:5,d:l=>`每 ${10-l} 秒擋下一次攻擊，破掉時凍結周圍`},
    shatter:{s:'frost',n:'碎裂',ic:'s_shatter',max:5,d:l=>`被減速或凍結的敵人死亡時，射出 ${2+l} 片冰刃`},
    spikes:{s:'frost',n:'冰川尖刺',ic:'s_spikes',max:5,d:l=>`每 4 秒朝敵人刺出一排冰柱，長度 ${6+l}`},
    zero:{s:'frost',ult:1,n:'奧義 · 絕對零度',ic:'s_zero',max:1,d:()=>'每 11 秒凍結畫面內所有敵人 2.4 秒並造成重傷'},
    orb:{s:'frost',ult:1,n:'奧義 · 寒冰寶珠',ic:'s_orb',max:1,d:()=>'每 5 秒放出緩慢前進的寶珠，沿路狂射冰刃'},
    c_atk:{n:'法術強度',ic:'atk',max:5,d:()=>'所有傷害 +12%'},
    c_cd:{n:'急速',ic:'hour',max:5,d:()=>'所有技能冷卻 -7%'},
    c_area:{n:'擴散',ic:'big',max:5,d:()=>'所有技能範圍 +14%，地上的聖域、毒雲也會跟著變大'},
    c_multi:{n:'多重施法',ic:'multi',max:2,d:()=>'基本攻擊多射 1 發'},
    c_hp:{n:'體魄',ic:'hp',max:5,d:()=>'最大生命 +20，並回復 25% 生命'},
    c_spd:{n:'輕靈',ic:'move',max:4,d:()=>'移動速度 +6%，衝刺冷卻 -6%'},
    c_xp:{n:'魂火牽引',ic:'soul',max:4,d:()=>'撿取範圍 +35%，經驗 +8%'},
    c_def:{n:'骨甲',ic:'armor',max:4,d:()=>'受到的傷害 -8%'},
    c_crit:{n:'會心',ic:'crit',max:5,d:()=>'暴擊率 +7%'}
  },
  /* 局內裝備：每個欄位的主數值（依稀有度）與特效 */
  gear:{
    weapon:{n:'傷害',k:'atk',v:[.10,.18,.28,.40,.55,.75]},
    head:{n:'冷卻',k:'cd',v:[.04,.07,.10,.14,.18,.23]},
    armor:{n:'生命',k:'hp',v:[18,32,50,72,100,140]},
    ring:{n:'暴擊率',k:'crit',v:[.05,.08,.12,.16,.21,.28]},
    neck:{n:'範圍',k:'area',v:[.06,.10,.14,.19,.25,.33]}
  },
  fx:{
    boom:{n:'擊殺時 12% 機率引發爆炸'}, thorn:{n:'受傷時向四周炸開衝擊波'}, dashn:{n:'衝刺的落點產生爆炸'},
    regen:{n:'每秒回復 0.6% 生命'}, extra:{n:'基本攻擊多射 1 發'}, dash2:{n:'衝刺冷卻 -25%'}
  }
};
})(window.POF_DATA);
