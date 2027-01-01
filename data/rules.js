/* 被遺忘者之路：遊戲資料（規則、場景主題、外觀、像素角色）
 * 資料分成 data/ 底下幾個檔案，載入順序：rules → enemies → stages → skills → gear → meta
 * 調整數值或新增內容只改 data/，不需要動 js/。 */
'use strict';
window.POF_DATA = {};
(function(D){

/* ---------- 規則 ----------
 * moveAttack：移動中的攻速倍率（0 = 只能站著攻擊，1 = 移動也全速；技能「移動施法」可再提高）
 * eventRooms / eliteRooms：主線章節第幾間是事件房、菁英房；最後一間固定是首領
 * matDaily：每個素材關每天可挑戰或掃蕩的次數
 * idleCapH：營地挖掘最多累積幾小時 */
D.RULES = {
  moveAttack: .6,
  rooms: 30,
  // 前三章普通難度的短版（困難以上仍是 30 間）：xp 局內經驗倍率、boss 首領血量倍率、step 房間進度換算（決定怪物數量）
  short: {
    c1: { rooms:10, event:[4], elite:[7], xp:2.2, boss:.6, step:1.6 },
    c2: { rooms:15, event:[5,11], elite:[8], xp:1.8, boss:.72, step:1.5 },
    c3: { rooms:20, event:[5,14], elite:[10,17], xp:1.4, boss:.85, step:1.3 },
  },
  // 各章額外強度（夢魘、骨塔、競技場不受影響）：普通難度全額、困難與地獄取平方根；親友試玩後第 3 章起太鬆，v1.15.0 加重
  tough: { c3:{hp:1.5,dmg:3.3}, c4:{hp:1.4,dmg:1.9}, c5:{hp:1.4,dmg:2}, c6:{hp:1.4,dmg:1.8}, c7:{hp:1.5,dmg:2.5}, c8:{hp:1.8,dmg:3.6}, c9:{hp:1.6,dmg:3}, c10:{hp:1.7,dmg:3.2} },
  eventRooms: [5, 15, 25],
  eliteRooms: [10, 20],
  matRooms: 6,
  matDaily: 3,
  idleCapH: 8,
  idleRate: { gold: 30, shards: 3 },     // 每小時，會乘上 (1 + 帳號等級 × 0.1)
  runXp: { base: 3, per: 3 },            // 局內升級所需經驗：base + per × 目前等級
  roomBudget: { base: 3.6, per: .26 },   // 戰鬥房的怪物點數：base + per × 房號（會再乘難度的 count）
  waves: { two: 4, three: 16 },          // 第幾間起可能出現 2 波、3 波
  waveEarly: .3,                         // 這一波剩下多少比例的怪時，下一波提前進場（0 = 清空才進場）
  roomDepth: { min: 21, max: 33 },     // 房間深度：直式手機自動加深到填滿畫面
  crowd: { chapter: .15, depth: .6 },    // 怪物倍率：每章 +15%；房間深度比例的 0.6 次方（個體血量除以倍率的平方根）
  juice: {                              // 打擊感（js/juice.js）
    vol: .55, knock: 1, fly: 1, debris: 1, overkill: .6,   // 音量、受擊退後、屍體擊飛、碎骨數量倍率、過量傷害門檻（溢出最大生命的比例）
    streak: { window: 4, show: 5, miles: [10,25,50,100], names: ['屠戮','血洗','亡者狂潮','天災降臨'], gold: [6,15,30,60] } },
  // 像素特效（js/pixfx.js）：pixelfx 輸出的 sprite sheet。fw/fh 單格尺寸、n 格數、cols 欄數、pv 腳底／命中點、sc 縮放、speed 播放速度
  pixfx: { on: true, px: .062, max: 14, fx: {
    blizzard: { src: 'assets/pixfx/blizzard.png', fw: 288, fh: 192, n: 103, cols: 9, fps: 30, pv: [144,150], sc: 1, under: true },  // ice/frost-nova（under：畫在角色後面）
    burst:    { src: 'assets/pixfx/burst.png',    fw: 208, fh: 150, n: 55,  cols: 7, fps: 30, pv: [104,124], sc: 1 },  // arcane/mana-burst
    shatter:  { src: 'assets/pixfx/shatter.png',  fw: 216, fh: 136, n: 28,  cols: 5, fps: 30, pv: [84,106],  sc: 1 },  // impacts/crit-hit（骨色）
    march:    { src: 'assets/pixfx/march.png',    fw: 200, fh: 220, n: 68,  cols: 9, fps: 30, pv: [100,192], sc: 1, speed: 1.3, under: true },  // arcane/magic-circle-cast（綠，從光柱開始）
    step_out: { src: 'assets/pixfx/step_out.png', fw: 136, fh: 96,  n: 32,  cols: 5, fps: 30, pv: [68,80],   sc: .75, speed: 1.3 },  // arcane/blink-out（原地殘影）
    step_in:  { src: 'assets/pixfx/step_in.png',  fw: 136, fh: 96,  n: 16,  cols: 4, fps: 30, pv: [68,80],   sc: 1, under: true } } }, // arcane/blink-in（落點光環）
  pack: 3,                               // 近戰小怪一次 3 隻以上會成群出現
  hitstop: { multi: 3, multiT: .045, elite: .08, boss: .16 }, // 命中停頓：多殺門檻、多殺/菁英/首領停頓秒數
  phase: { tides:[2,3], warn:[2.5,2.1], safe:2, dmg:1.5, adds:2 },   // 沼蛇轉階段：毒潮次數、預警秒數、安全圈半徑、傷害倍率、每波小怪
  // 夢魘 N 階：生命 hp × gHp^(N-1)、傷害 dmg × gDmg^(N-1)，以第七章 Lv lv 為基準（v1.3.0 用自動玩家＋實際遊玩紀錄校準）
  // ramp：第 1 間到最後一間的倍率（開局手上沒技能，前面放輕、後面加重）
  // skip：整局受傷總量（以最大生命為 1）低於這兩個數字，一次解鎖 3 階、2 階
  // 勇者小怪：p 每波出現機率（依難度），n 最多幾隻，hp／dmg 倍率
  champ: { p:{ n:.2, h:.4, x:.55, m:.6, tower:.4 }, n:3, hp:2.4, dmg:1.1 },
  nightmare: { lv:22, hp:3, gHp:1.5, dmg:2.2, gDmg:1.22, loot:.12, lootMax:6, gear:24, gearPer:5, rampHp:[.6,1.9], rampDmg:[.75,1.2], skip:[.6,1.5], soft:{ from:6, gHp:1.41, gDmg:1.27 } },
  // 第九章場地流星（js/chapter9.js）：every 平均間隔秒、dmg 砸到玩家（最大生命比例）、foe 砸到敵人（攻擊力倍率）、碎片 life 秒、buff 傷害倍率 buffT 秒
  sky: { every:5.5, r:1.5, dmg:.14, foe:4, life:7, buff:1.35, buffT:6 },
  // 第十章王令（js/chapter10.js）：from 第幾間開始、every 平均間隔秒、warn 預警秒、dmg 抗命傷害（最大生命比例）
  throne: { from:8, every:12, warn:1.9, dmg:.15 },
  // 亡者競技場（js/arena.js）：hp＝首領血量（本週基準每秒傷害的秒數）、dmg＝一擊傷害（有效生命比例）、step 每場遞增、add 召喚物血量、head 起步技能、heal 每場回血、picks 每場選技能次數
  //   rank：hp、dmg 倍率，gear 裝備等級加成，cry…xp 每位首領每週一次的獎勵，chest 全勝裝備件數，minR 其中一件保底稀有度
  arena: { fights:5, hp:120, dmg:.066, stepHp:1.15, stepDmg:.2, add:9, head:10, heal:.3, picks:4, rank:[
    { n:'見習', col:'#c9c2b0', hp:1,   dmg:1,   spd:1,    gear:0, cry:20, gold:1800, dust:15, sh:25, xp:1500, chest:2, minR:3 },
    { n:'鬥士', col:'#6ad0a0', hp:1.7, dmg:1.2, spd:1.04, gear:2, cry:30, gold:2600, dust:25, sh:35, xp:2300, chest:3, minR:3 },
    { n:'冠軍', col:'#ffb04a', hp:2.7, dmg:1.42,spd:1.08,  gear:4, cry:45, gold:3600, dust:40, sh:50, xp:3300, chest:3, minR:4 },
    { n:'不朽', col:'#ff5a5a', hp:4.0, dmg:1.6, spd:1.12, gear:7, cry:65, gold:5000, dust:60, sh:70, xp:4500, chest:4, minR:5 } ] },
  // 美術風格切換（手繪／3D／像素）：false 隱藏選項並固定手繪，要恢復改成 true
  styleSwitch: false,
  // 快速通關（js/quick.js）：c 難度係數、daily 每日重複次數、loot 局內撿取折算
  quick: { c:.2, daily:10, loot:.8 },
  roomHp: .05,                           // 每往後一間，怪物生命 +5%
  roomDmg: .012,
  // 無盡骨塔：每段 10 層（第 5 層事件、第 8 層菁英、第 10 層首領），主題依序輪替五章
  // v0.9.1 怪物強度改成「每層複利」：生命 × gHp^(層-1)、傷害 × gDmg^(層-1)（以 Lv lvBase 為底）
  //   gHp 1.035 ≈ 每 10 層 ×1.41；gDmg 1.025 ≈ 每 10 層 ×1.28
  // press：塔之重壓，同一局每多通過一段，怪物生命與傷害再 +8%
  // lv / lvPer 只用在獎勵與裝備等級；cyc 只影響數量、詞綴、速度、神話掉落
  tower: { floors:10, qc:.05, event:[5], elite:[8], lvBase:3, lvPer:3.2, gHp:1.035, gDmg:1.025, press:.08, head:{ from:5, per:1, max:18 }, budget:{ base:4, seg:2.5, per:1.5 }, heal:.25 }
};

/* ---------- 場景主題 ----------
 * kind：dungeon 地城（KayKit 地城素材）或 outdoor 野外（自然包、萬聖節素材）
 * kit 裡的檔名：沒寫資料夾就是 assets/dungeon/；halloween/、nature/ 開頭就是對應資料夾
 * tint：素材染色；banner：牆上旗幟；obstacles：房內障礙；decor：沿牆裝飾 */
D.THEMES = {
  crypt: { name:'墓窖', kind:'dungeon', fog:'#0c0b11', torch:'#7dff8a', torchCore:'#d8ffd0', hemiSky:'#6e6a92', hemiGround:'#1a1720', sun:'#a9b4ff', amb:.62, card:['#1f2a24','#121417','#8fe36a'],
           kit:{ tint:'#b4b8cc', banner:'banner_thin_green', obstacles:['pillar','pillar_decorated','trunk_large_A','pillar'], decor:['candle_triple','candle_lit','sword_shield_broken','barrel_small','trunk_medium_A','bottle_A_green','halloween/bone_A'] } },
  abbey: { name:'修道院', kind:'dungeon', fog:'#140d0c', torch:'#ffae55', torchCore:'#fff0c8', hemiSky:'#c9a68a', hemiGround:'#2a1d18', sun:'#ffd9b0', amb:.7, card:['#3a1c1e','#171214','#ff8a6a'],
           kit:{ tint:'#ffe4cc', banner:'banner_thin_red', obstacles:['pillar_decorated','barrel_large','crates_stacked','table_long_broken'], decor:['candle_triple','barrel_small','box_small','shelf_small_candles','stool','candle_lit','box_stacked'] } },
  grove: { name:'腐化林地', kind:'outdoor', fog:'#0d1410', torch:'#c6ff6a', torchCore:'#f0ffd0', hemiSky:'#8fa88a', hemiGround:'#1a2016', sun:'#d8ffc8', amb:.72, card:['#1e2a18','#10140d','#b6f06a'],
           ground:['#3b4a2c','#4a5934','#2f3a24'], kit:{ tint:'#c8d8b0', rocks:['nature/rock_medium_1','nature/rock_medium_2','nature/rock_medium_3'], big:['nature/rock_big_1','nature/rock_big_2'], trees:['halloween/tree_dead_large','halloween/tree_dead_medium','halloween/tree_dead_small'],
           obstacles:['nature/rock_medium_1','nature/mushroom_redcap','halloween/tree_dead_large','nature/rock_medium_3'], decor:['nature/mushroom_common','nature/grass_common_short','nature/fern_1','nature/mushroom_redcap','halloween/bone_A','nature/grass_common_short'], light:'halloween/lantern_standing' } },
  swamp: { name:'瘴氣沼澤', kind:'outdoor', fog:'#0a1210', torch:'#a8ff5a', torchCore:'#f0ffd0', hemiSky:'#7fa88f', hemiGround:'#141c14', sun:'#cfe8c0', amb:.7, card:['#1a2c22','#0c1410','#a8ff5a'],
           ground:['#2f3d2c','#3a4a34','#22301f'], kit:{ tint:'#a8c0a0', rocks:['nature/rock_medium_1','nature/rock_medium_2','nature/rock_medium_3'], big:['nature/rock_big_1','nature/rock_big_2'], trees:['halloween/tree_dead_large','halloween/tree_dead_medium','halloween/tree_dead_small'],
           obstacles:['halloween/tree_dead_large','nature/rock_medium_1','nature/mushroom_redcap'], decor:['nature/fern_1','nature/grass_common_short','nature/mushroom_common','halloween/bone_A'], light:'halloween/post_lantern' } },
  goblin: { name:'地底哥布林城', kind:'dungeon', fog:'#100b07', torch:'#ffa04a', torchCore:'#fff0c8', hemiSky:'#b89878', hemiGround:'#241a12', sun:'#ffd8a8', amb:.68, card:['#33241a','#150f0a','#ffa04a'],
           kit:{ tint:'#d8b898', banner:'banner_thin_yellow', obstacles:['crates_stacked','barrel_large','pillar','trunk_large_A'], decor:['barrel_small','box_small','box_stacked','candle_lit','sword_shield_broken','stool'] } },
  desert: { name:'沉沙神殿', kind:'dungeon', fog:'#120d08', torch:'#6ad8ff', torchCore:'#e0f8ff', hemiSky:'#d8b888', hemiGround:'#2a2014', sun:'#ffe8b8', amb:.74, card:['#3a2c18','#17120b','#ffd070'],
           kit:{ tint:'#ffe0a8', banner:'banner_thin_yellow', obstacles:['pillar_decorated','halloween/coffin','pillar','crates_stacked'], decor:['candle_triple','halloween/coffin','box_small','halloween/bone_A','barrel_small'] } },
  sky: { name:'墜星浮島', kind:'dungeon', fog:'#0a0e1a', torch:'#8fc8ff', torchCore:'#eaf6ff', hemiSky:'#a8b8e8', hemiGround:'#1a2036', sun:'#dce8ff', amb:.76, card:['#1a2444','#0c1020','#9fd0ff'],
           kit:{ tint:'#d0e0ff', banner:'banner_thin_yellow', obstacles:['pillar_decorated','halloween/coffin','pillar','crates_stacked'], decor:['candle_triple','halloween/coffin','box_small','halloween/bone_A','barrel_small'] } },
  throne: { name:'亡者王座', kind:'dungeon', fog:'#070a09', torch:'#6aff9a', torchCore:'#e0ffe8', hemiSky:'#88a898', hemiGround:'#121a16', sun:'#d0e8d8', amb:.7, card:['#12241c','#080d0b','#7dffa8'],
           kit:{ tint:'#a8c0b0', banner:'banner_thin_yellow', obstacles:['pillar_decorated','halloween/coffin','pillar','crates_stacked'], decor:['candle_triple','halloween/coffin','box_small','halloween/bone_A','barrel_small'] } },
  arena: { name:'亡者競技場', kind:'dungeon', fog:'#100a08', torch:'#ff9a4a', torchCore:'#fff0d0', hemiSky:'#b89a88', hemiGround:'#241814', sun:'#ffd8b0', amb:.72, card:['#3a1e18','#170e0c','#ff8a5a'],
           kit:{ tint:'#e0c0a8', banner:'banner_thin_yellow', obstacles:['pillar_decorated','halloween/coffin','pillar','crates_stacked'], decor:['candle_triple','halloween/coffin','box_small','halloween/bone_A','barrel_small'] } },
  frost: { name:'銀霜之巔', kind:'outdoor', fog:'#0c1220', torch:'#9fe6ff', torchCore:'#eafaff', hemiSky:'#b8d0ff', hemiGround:'#1a2232', sun:'#e0ecff', amb:.82, card:['#1a2638','#0e121c','#9fe6ff'],
           ground:['#7f8ea8','#97a6bf','#66748e'], kit:{ tint:'#dbe8ff', rocks:['nature/rock_medium_1','nature/rock_medium_2','nature/rock_medium_3'], big:['nature/rock_big_1','nature/rock_big_2'], trees:['halloween/tree_pine_yellow_large','halloween/tree_pine_yellow_medium','halloween/tree_dead_large'], treeTint:{h:.58,s:.35,l:1.15,add:.08},
           obstacles:['nature/rock_medium_2','halloween/tree_pine_yellow_medium','nature/rock_medium_1','halloween/gravestone'], decor:['nature/rock_medium_2','halloween/bone_A','halloween/ribcage','nature/grass_common_short'], light:'halloween/lantern_standing', snow:true } },
  abyss: { name:'魔淵祭壇', kind:'dungeon', fog:'#120608', torch:'#ff5a2a', torchCore:'#ffd0a0', hemiSky:'#a8605a', hemiGround:'#1e0c0c', sun:'#ffb090', amb:.66, card:['#3a1010','#140808','#ff6a3a'],
           kit:{ tint:'#d89088', banner:'banner_thin_red', obstacles:['halloween/pillar','halloween/coffin','halloween/grave_A','pillar_decorated'], decor:['halloween/skull_candle','halloween/pumpkin_orange_jackolantern','halloween/ribcage','halloween/lantern_standing','halloween/bone_A','halloween/plaque_candles','halloween/pumpkin_yellow_jackolantern'] } },
  grave: { name:'骨塚', kind:'dungeon', fog:'#0b0e0c', torch:'#c08cff', torchCore:'#f0e0ff', hemiSky:'#7d8f86', hemiGround:'#141812', sun:'#c8d8ff', amb:.62, card:['#232030','#121117','#c08cff'],
           kit:{ tint:'#bccab4', banner:'banner_thin_white', obstacles:['pillar','halloween/grave_A','trunk_large_A','halloween/coffin'], decor:['candle_lit','sword_shield_broken','halloween/ribcage','halloween/bone_A','halloween/skull_candle'] } },
  vault: { name:'金庫', kind:'dungeon', fog:'#100c09', torch:'#ffcf6a', torchCore:'#fff4d0', hemiSky:'#c9b08a', hemiGround:'#221a14', sun:'#ffe2b0', amb:.7, card:['#3a2e18','#17130e','#e2b84d'],
           kit:{ tint:'#ffe6c0', banner:'banner_thin_yellow', obstacles:['chest_gold','coin_stack_large','crates_stacked','barrel_large'], decor:['coin_stack_small','chest','box_small','candle_triple','barrel_small','coin_stack_small'] } },
  runes: { name:'符文祭壇', kind:'dungeon', fog:'#0a0a16', torch:'#7d9bff', torchCore:'#e0e8ff', hemiSky:'#7a80c8', hemiGround:'#14142a', sun:'#c0c8ff', amb:.66, card:['#1c1f3a','#0e0f1a','#8fa8ff'],
           kit:{ tint:'#b0b8e8', banner:'banner_thin_white', obstacles:['pillar_decorated','halloween/shrine_candles','pillar'], decor:['halloween/plaque_candles','candle_triple','halloween/skull_candle','bottle_A_green','candle_lit'] } },
  mine:  { name:'魂晶礦坑', kind:'outdoor', fog:'#071214', torch:'#5affe6', torchCore:'#e0fffa', hemiSky:'#6aa8a8', hemiGround:'#0e1a1a', sun:'#c0fff4', amb:.66, card:['#122c2c','#0a1414','#5affe6'],
           ground:['#2c3436','#363f42','#22292b'], kit:{ tint:'#a8c8c8', rocks:['nature/rock_medium_1','nature/rock_medium_2','nature/rock_medium_3'], big:['nature/rock_big_1','nature/rock_big_2'], trees:['nature/rock_big_1','nature/rock_big_2'],
           obstacles:['nature/rock_medium_3','nature/rock_medium_1','nature/rock_medium_2'], decor:['nature/rock_medium_2','halloween/lantern_standing','halloween/bone_A'], light:'halloween/post_lantern', crystals:'#5affe6' } }
};

/* ---------- 塑造亡者（主角外觀） ----------
 * body：身體模型；head/back：從哪個模型借哪個零件；robe：袍子顏色（h 色相、s 飽和、l 亮度倍率）
 * 動畫全部共用骷髏法師的骨架，所以任何組合都能正常動作 */
D.LOOKS = {
  body:[ {id:'mage',n:'法師骨架',model:'sk_mage'}, {id:'warrior',n:'戰士骨架',model:'sk_warrior'}, {id:'rogue',n:'盜賊骨架',model:'sk_rogue'}, {id:'minion',n:'小兵骨架',model:'sk_minion'} ],
  head:[ {id:'hat',n:'尖頂法師帽',from:'sk_mage',part:'Skeleton_Mage_Hat'}, {id:'hood',n:'盜賊兜帽',from:'sk_rogue',part:'Skeleton_Rogue_Hood'}, {id:'helmet',n:'骸骨戰盔',from:'sk_warrior',part:'Skeleton_Warrior_Helmet'}, {id:'none',n:'不戴（光頭骷髏）'} ],
  back:[ {id:'none',n:'無'}, {id:'cape',n:'盜賊披風',from:'sk_rogue',part:'Skeleton_Rogue_Cape'}, {id:'cloak',n:'破舊斗篷',from:'sk_warrior',part:'Skeleton_Warrior_Cloak'}, {id:'rags',n:'屍布',from:'sk_minion',part:'Skeleton_Minion_Cloak'} ],
  weapon:[ {id:'staff',n:'骨杖',model:'w_staff'}, {id:'blade',n:'骨刃',model:'w_blade'}, {id:'axe',n:'骨斧',model:'w_axe'}, {id:'crossbow',n:'骨弩',model:'w_crossbow'} ],
  off:[ {id:'none',n:'空手'}, {id:'shield',n:'小骨盾',model:'w_shield'}, {id:'shieldL',n:'大骨盾',model:'w_shield_l'} ],
  eye:[ {n:'邪能綠',c:'#9dff6a'}, {n:'寒魂藍',c:'#6ad8ff'}, {n:'虛空紫',c:'#c38cff'}, {n:'血怒紅',c:'#ff4a3a'}, {n:'聖骸金',c:'#ffd04a'}, {n:'亡者白',c:'#f2f2ff'} ],
  robe:[ {n:'緋紅（原色）',sw:'#8e2a3e'}, {n:'墓苔綠',h:.36,s:.55,l:1,sw:'#2f6b3a'}, {n:'深淵藍',h:.62,s:.6,l:1,sw:'#2c4a8a'}, {n:'暗影紫',h:.77,s:.55,l:1,sw:'#5a2f7a'}, {n:'灰燼',h:0,s:.06,l:1.05,sw:'#6b6670'}, {n:'漆黑',h:.7,s:.15,l:.45,sw:'#1e1c24'}, {n:'舊金',h:.11,s:.65,l:1.15,sw:'#a07a2a'} ],
  def:{ body:'mage', head:'hat', back:'none', weapon:'staff', off:'none', eye:0, robe:0 }
};

/* ---------- 像素角色（預設風格；3D 模型可在出征頁切換） ----------
 * a：0x72 DungeonTileset II（CC0）。舊格式 f:[x, y, 寬, 高]，idle 從 x 起 4 格、run 接在後面 4 格（run:false 沿用 idle）
 * lm：Luiz Melo「Monsters Creatures Fantasy」（免費可商用），w/h + anim 表 [x, y, 格數]，有攻擊、受擊、死亡動作
 * tint：像素圖色調（同一張圖做出不同怪）；body：身體高度（像素），用來放投射物出手點 */
D.PIXEL = {
  sheet:'assets/pixel/dungeon_tileset_ii.png', px:.062,
  sheets:{ lm:'assets/pixel/monsters_lm.png' },
  chars:{
    minion: { f:[368,88,16,16], tint:'#a8ff98' },
    // 第一章 灰燼墓窖
    ghoul:  { f:[368,88,16,16] },
    guard:  { f:[368,156,16,20], scale:1.15 },
    necro:  { f:[368,228,16,20], run:false },
    // 第二章 緋紅修道院
    zealot: { f:[128,100,16,28], tint:'#ffc4bc' },
    priest: { f:[128,132,16,28], tint:'#ffd8c8' },
    fanatic:{ f:[128,292,16,28], scale:1.05 },
    barb:   { f:[128,68,16,28], tint:'#ff9c8c', scale:1.1 },
    ranger: { f:[128,36,16,28], tint:'#ffe0b8' },
    assassin:{ f:[368,348,16,20], tint:'#ffb0b0' },
    // 第三章 腐化林地
    mushnub:{ f:[432,112,16,16], run:false, scale:1.15 },
    ghost:  { f:[368,112,16,16], run:false, tint:'#d8b8ff', scale:1.1 },
    hywirl: { f:[368,252,16,20], tint:'#c8a8ff', scale:1.1 },
    // 第四章 銀霜之巔
    icemin: { f:[432,136,16,16], run:false },
    iceguard:{ f:[368,180,16,20], tint:'#b8dcff', scale:1.2 },
    frostghost:{ f:[368,304,16,16], tint:'#a8ecff', scale:1.1 },
    golem:  { f:[16,334,32,34], tint:'#c4e2ff', scale:.85 },
    // 第五章 魔淵祭壇
    imp:    { f:[368,64,16,16], scale:1.1 },
    // 首領
    warden: { sh:'lm', w:146, h:57, body:44, scale:1.05, anim:{ idle:[0,0,4], run:[0,57,4], atk:[0,114,8], hit:[0,171,4], die:[0,228,4] } },
    inquis: { f:[128,100,16,28], tint:'#ff8a80', scale:2.1 },
    mushking:{ sh:'lm', w:80, h:45, body:40, scale:1.5, tint:'#d8ffb0', anim:{ idle:[0,285,4], run:[0,330,8], atk:[0,375,8], hit:[0,420,4], die:[0,465,4] } },
    wyrm:   { sh:'lm', w:32, h:36, scale:1.7, anim:{ idle:[1200,0,4], run:[1328,0,4] } },
    demonR: { f:[16,428,32,36], scale:1.5 },
    demonB: { sh:'lm', w:32, h:36, scale:1.5, anim:{ idle:[1200,36,4], run:[1328,36,4] } }
  },
  alias:{ bogling:'ghoul', wasp:'ghost', toad:'mushnub', hexer:'necro', brute:'golem', hydra:'wyrm', goblin:'imp', bomber:'assassin', gshaman:'necro', rider:'hywirl', scrapbot:'golem', mimic:'mushnub', goblinking:'demonR', scarab:'mushnub', blackscarab:'golem', mummy:'guard', sandpriest:'necro', dustdevil:'hywirl', sandgolem:'golem', pharaoh:'inquis' },
  // PixelLab 8 方向素材包：列在這裡的 id 會讀 assets/pixel/pl/<id>.json，覆蓋上面 chars 的同名設定（檔案不存在就沿用舊圖）
  packs:[],
  // 主角像素造型（外觀頁選擇；第一個是預設）
  heroes:[
    { id:'lich', n:'亡靈法師', f:[128,164,16,28], tint:'#c4eab8' },
    { id:'dk',   n:'死亡騎士', f:[128,68,16,28],  tint:'#a8b4cc' },
    { id:'wiz',  n:'藍袍巫師', f:[128,132,16,28] },
    { id:'kn',   n:'焰冠騎士', f:[128,100,16,28] },
    { id:'elf',  n:'精靈遊俠', f:[128,36,16,28] },
    { id:'elff', n:'精靈獵手', f:[128,4,16,28] },
    { id:'liz',  n:'蜥蜴術士', f:[128,196,16,28] },
    { id:'liz2', n:'沼澤蜥蜴', f:[128,228,16,28] },
    { id:'dw',   n:'金鬚矮人', f:[128,260,16,28] },
    { id:'dw2',  n:'紅鬚矮人', f:[128,292,16,28] }
  ]
};

})(window.POF_DATA);
