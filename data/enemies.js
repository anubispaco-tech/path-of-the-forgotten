/* 被遺忘者之路：怪物
 * model：模型（assets/ 底下的路徑，不含 .glb）
 * ai：chase 追擊、charger 衝鋒、caster 遠程、slammer 重擊、boss 首領
 * hp / dmg 為 1 級基礎值，會隨章節等級、房號、難度成長
 * xp：擊殺掉落的局內經驗；cost：戰鬥房的點數（越強越貴）
 * fly：飛行高度；emis：自發光顏色（讓暗色模型看得清楚）
 * tint：顏色相乘（只能變暗、偏色）；recolor：把貼圖整個換色相（h 色相 0–1、s 飽和倍率、l 亮度倍率），例如紅色恐龍變冰藍
 * 首領的 moves：可用招式（nova 彈幕、slam 重擊、charge 衝鋒、summon 召喚、spores 毒雲） */
'use strict';
(function(D){

D.ENEMIES = {
  // 第一章：墓窖
  ghoul:   { n:'瘟疫骷髏', model:'sk_minion', scale:.62, r:.42, hp:38,  dmg:10, spd:2.7, ai:'chase',   gold:[1,2], xp:1, cost:1,   eye:'#ff4a3a', rise:true },
  guard:   { n:'骸骨衛士', model:'sk_warrior', scale:.7, r:.5,  hp:105, dmg:18, spd:1.7, ai:'charger', gold:[2,4], xp:3, cost:2.5, eye:'#ff4a3a', rise:true, wr:'w_axe', wl:'w_shield' },
  necro:   { n:'瘟疫術士', model:'sk_mage',   scale:.64, r:.42, hp:52,  dmg:12, spd:2.0, ai:'caster',  gold:[2,3], xp:2, cost:1.5, eye:'#c06bff', rise:true, wr:'w_staff', tint:'#b8a0d8', bolt:'#c06bff', shots:1 },
  // 第二章：修道院
  zealot:  { n:'緋紅衛兵',   model:'knight',  scale:.66, r:.46, hp:95,  dmg:16, spd:2.0, ai:'slammer', gold:[2,4], xp:3, cost:2.5, show:['1H_Sword','Round_Shield'], tint:'#ffb0a8' },
  priest:  { n:'緋紅牧師',   model:'hmage',   scale:.64, r:.42, hp:58,  dmg:12, spd:2.0, ai:'caster',  gold:[2,4], xp:2, cost:1.5, show:['1H_Wand'], tint:'#ffc0b0', bolt:'#ffe08a', shots:3 },
  fanatic: { n:'緋紅狂熱者', model:'knight',  scale:.68, r:.48, hp:115, dmg:20, spd:1.8, ai:'charger', gold:[3,5], xp:4, cost:3,   show:['2H_Sword'], tint:'#ff9088' },
  barb:    { n:'聖團狂戰士', model:'barb',    scale:.7,  r:.5,  hp:130, dmg:22, spd:1.9, ai:'charger', gold:[3,5], xp:4, cost:3,   show:['2H_Axe','Barbarian_Hat','Barbarian_Cape'], tint:'#ffc8b8' },
  ranger:  { n:'聖團遊俠',   model:'rogueh',  scale:.66, r:.42, hp:60,  dmg:14, spd:2.3, ai:'caster',  gold:[2,4], xp:2, cost:1.5, show:['2H_Crossbow','Rogue_Cape'], tint:'#ffd8c0', bolt:'#ffe9a0', shots:1, boltSpd:9 },
  assassin:{ n:'緋紅刺客',   model:'rogue',   scale:.64, r:.4,  hp:55,  dmg:13, spd:3.5, ai:'chase',   gold:[2,3], xp:2, cost:1.5, show:['Knife','Knife_Offhand','Rogue_Cape'], tint:'#ff9a9a' },
  // 第三章：腐化林地
  mushnub: { n:'腐菌怪',   model:'monsters/mushnub', scale:.42, r:.48, hp:70,  dmg:14, spd:2.4, ai:'chase',   gold:[1,3], xp:1, cost:1,   tint:'#d8ffb0' },
  ghost:   { n:'怨魂',     model:'monsters/ghost',   scale:.5,  r:.45, hp:60,  dmg:14, spd:2.2, ai:'caster',  gold:[2,3], xp:2, cost:1.5, fly:.55, emis:'#3a2a5a', bolt:'#c38cff', shots:2 },
  hywirl:  { n:'颶風靈',   model:'monsters/hywirl',  scale:.5,  r:.5,  hp:110, dmg:18, spd:2.4, ai:'charger', gold:[2,4], xp:3, cost:2.5, fly:.45, emis:'#24103a' },
  // 第四章：銀霜之巔
  icemin:  { n:'霜骨',       model:'sk_minion',  scale:.62, r:.42, hp:60,  dmg:14, spd:2.9, ai:'chase',   gold:[1,2], xp:1, cost:1,   eye:'#6ad8ff', rise:true, tint:'#bcd8ff' },
  iceguard:{ n:'冰封衛士',   model:'sk_warrior', scale:.72, r:.5,  hp:160, dmg:22, spd:1.8, ai:'charger', gold:[2,4], xp:4, cost:3,   eye:'#6ad8ff', rise:true, wr:'w_axe', wl:'w_shield_l', tint:'#bcd8ff' },
  frostghost:{n:'霜魂',      model:'monsters/ghost',  scale:.52, r:.45, hp:80,  dmg:16, spd:2.2, ai:'caster',  gold:[2,4], xp:2, cost:2,   fly:.6, emis:'#1a3a5a', recolor:{h:.56,s:.7,l:1.6,add:.12}, bolt:'#9fe6ff', shots:3 },
  golem:   { n:'霜棘魔像',   model:'monsters/cactoro', scale:.55, r:.6,  hp:220, dmg:26, spd:1.5, ai:'slammer', gold:[3,5], xp:5, cost:4,   recolor:{h:.55,s:.55,l:1.1,add:.05} },
  // 第五章：魔淵祭壇
  imp:     { n:'魔淵小鬼', model:'monsters/demon', scale:.36, r:.4, hp:70, dmg:16, spd:3.2, ai:'chase', gold:[1,3], xp:1, cost:1, tint:'#ffb0a0' },

  // 第六章：瘴氣沼澤（pool：死後留下毒池）
  bogling: { n:'沼澤溺屍', model:'sk_minion', scale:.64, r:.44, hp:95,  dmg:18, spd:2.6, ai:'chase',   gold:[1,3], xp:1, cost:1,   rise:true, eye:'#e8ff5a', tint:'#a8c890', debris:'#7a9a5a' },
  wasp:    { n:'瘴沼巨蜂', model:'monsters/ghost', scale:.42, r:.38, hp:62, dmg:17, spd:4.1, ai:'chase', gold:[1,3], xp:2, cost:1.5, fly:.75, recolor:{h:.2,s:1,l:1}, debris:'#c8b04a' },
  toad:    { n:'毒囊巨蟾', model:'monsters/mushnub', scale:.55, r:.56, hp:190, dmg:24, spd:1.9, ai:'charger', gold:[2,4], xp:3, cost:2.5, pool:1, tint:'#a8e0a0', debris:'#7fae5a' },
  hexer:   { n:'沼地巫醫', model:'sk_mage', scale:.64, r:.42, hp:100, dmg:17, spd:2.1, ai:'caster', gold:[2,4], xp:2, cost:2, eye:'#b0ff3a', rise:true, wr:'w_staff', tint:'#a8c0a0', bolt:'#b0ff3a', shots:3 },
  brute:   { n:'泥沼巨怪', model:'monsters/cactoro', scale:.6, r:.64, hp:320, dmg:30, spd:1.5, ai:'slammer', gold:[3,6], xp:5, cost:4, pool:1, recolor:{h:.24,s:.6,l:.8}, debris:'#6a5a3a' },

  // 第七章：地底哥布林城（lob：丟炸彈，落點有預警）
  goblin:  { n:'哥布林小兵', model:'sk_minion', scale:.58, r:.4, hp:105, dmg:20, spd:3.1, ai:'chase', gold:[2,4], xp:1, cost:1, tint:'#9fd07a', debris:'#7f9a5a' },
  bomber:  { n:'哥布林爆破手', model:'sk_rogue', scale:.6, r:.42, hp:115, dmg:23, spd:2.3, ai:'caster', gold:[2,5], xp:2, cost:2, lob:1, bolt:'#ffa53a', shots:1, tint:'#a8d088', debris:'#7f9a5a' },
  gshaman: { n:'哥布林薩滿', model:'sk_mage', scale:.6, r:.42, hp:110, dmg:20, spd:2.1, ai:'caster', gold:[2,5], xp:2, cost:2, wr:'w_staff', bolt:'#ff6a2a', shots:3, boltSpd:6.4, tint:'#c8d098', debris:'#7f9a5a' },
  rider:   { n:'巨鼠騎兵', model:'monsters/dino', scale:.42, r:.55, hp:230, dmg:27, spd:2.7, ai:'charger', gold:[3,5], xp:4, cost:3, recolor:{h:.08,s:.5,l:.7}, debris:'#6a5040' },
  mimic:   { n:'貪吃寶箱', model:'monsters/mushnub', scale:.55, r:.52, hp:260, dmg:30, spd:2.6, ai:'charger', gold:[12,20], xp:5, cost:4, tint:'#d8a860', debris:'#a8783a' },
  scrapbot:{ n:'廢鐵機兵', model:'monsters/cactoro', scale:.55, r:.58, hp:360, dmg:33, spd:1.7, ai:'slammer', gold:[4,7], xp:5, cost:4, recolor:{h:.07,s:.5,l:.8}, debris:'#8a7a6a' },

  // 第八章：沉沙神殿（revive：第一次倒下會爬起來；sand：死後留下流沙）
  scarab:  { n:'黃金聖甲蟲', model:'monsters/mushnub', scale:.36, r:.36, hp:96, dmg:24, spd:3.7, ai:'chase', gold:[2,4], xp:1, cost:.8, tint:'#ffd070', debris:'#d8a83a' },
  mummy:   { n:'守陵木乃伊', model:'sk_warrior', scale:.66, r:.46, hp:170, dmg:26, spd:2.2, ai:'chase', gold:[2,5], xp:2, cost:2, revive:.4, tint:'#e0d0a0', wr:'w_blade', debris:'#d8c89a' },
  sandpriest:{ n:'沙神祭司', model:'sk_mage', scale:.64, r:.42, hp:130, dmg:22, spd:2.1, ai:'caster', gold:[3,5], xp:2, cost:2, wr:'w_staff', bolt:'#ffe08a', shots:5, boltSpd:6.4, tint:'#ffe0a0', debris:'#d8c89a' },
  dustdevil:{ n:'沙塵惡靈', model:'monsters/hywirl', scale:.52, r:.5, hp:190, dmg:26, spd:2.9, ai:'charger', gold:[3,5], xp:3, cost:2.5, fly:.45, sand:1, recolor:{h:.1,s:.6,l:1.1}, debris:'#d8b070' },
  blackscarab:{ n:'黑曜聖甲蟲', model:'monsters/cactoro', scale:.5, r:.6, hp:310, dmg:31, spd:2.4, ai:'charger', gold:[4,7], xp:4, cost:3.5, recolor:{h:.6,s:.4,l:.5}, debris:'#3a4a5a' },
  sandgolem:{ n:'砂岩守衛', model:'monsters/cactoro', scale:.6, r:.62, hp:430, dmg:36, spd:1.6, ai:'slammer', gold:[4,8], xp:5, cost:4, sand:1, recolor:{h:.1,s:.5,l:1}, debris:'#c8a870' },

  // 第九章：墜星浮島（star：施法改成落星；shed：倒下裂成兩隻）
  stargoyle:{ n:'碎星石像鬼', model:'monsters/ghost', scale:.42, r:.38, hp:112, dmg:26, spd:3.9, ai:'chase', gold:[2,4], xp:1, cost:1, fly:.7, recolor:{h:.58,s:.4,l:1.3}, debris:'#b8c8e0' },
  comet:    { n:'彗星怨靈', model:'monsters/hywirl', scale:.42, r:.38, hp:120, dmg:27, spd:3.3, ai:'charger', gold:[2,4], xp:2, cost:1.6, fly:.5, recolor:{h:.56,s:.8,l:1.3}, debris:'#9fd0ff' },
  skyknight:{ n:'虛空騎士', model:'sk_warrior', scale:.7, r:.48, hp:215, dmg:30, spd:2.5, ai:'charger', gold:[3,6], xp:3, cost:2.5, tint:'#cfe0ff', wr:'w_blade', debris:'#c8d8f0' },
  astromancer:{ n:'星象師', model:'sk_mage', scale:.64, r:.42, hp:150, dmg:25, spd:2.1, ai:'caster', gold:[3,6], xp:2, cost:2, star:1, wr:'w_staff', bolt:'#9fe6ff', tint:'#8fa0e0', debris:'#5a6aa8' },
  marblegolem:{ n:'大理石魔像', model:'monsters/cactoro', scale:.6, r:.62, hp:470, dmg:38, spd:1.7, ai:'slammer', gold:[5,9], xp:5, cost:4, shed:'comet', recolor:{h:.58,s:.2,l:1.3}, debris:'#d0d8e8' },

  // 第十章：亡者王座（block 舉盾、scream 尖嘯、raise 復燃、enrage 半血激怒）
  bonehound:{ n:'王室骨犬', model:'monsters/mushnub', scale:.42, r:.4, hp:125, dmg:29, spd:4.3, ai:'chase', gold:[2,5], xp:1, cost:1, tint:'#c8d8b8', debris:'#c8c0a8' },
  royalguard:{ n:'王座衛士', model:'sk_warrior', scale:.72, r:.5, hp:260, dmg:34, spd:2.3, ai:'chase', gold:[4,7], xp:3, cost:2.5, block:1, tint:'#a89868', wr:'w_blade', debris:'#6a5a3a' },
  banshee:  { n:'哭號女妖', model:'monsters/ghost', scale:.6, r:.42, hp:175, dmg:28, spd:2.6, ai:'caster', gold:[3,6], xp:3, cost:2.3, fly:.4, scream:1, bolt:'#9dff6a', shots:3, boltSpd:6.6, recolor:{h:.4,s:.5,l:1.1}, debris:'#8fd0a8' },
  courtnec: { n:'宮廷死靈師', model:'sk_mage', scale:.66, r:.44, hp:190, dmg:28, spd:2, ai:'caster', gold:[4,7], xp:3, cost:2.8, raise:'bonehound', wr:'w_staff', bolt:'#9dff6a', shots:4, boltSpd:6.4, tint:'#6a9a7a', debris:'#4a6a5a' },
  headsman: { n:'王家劊子手', model:'monsters/cactoro', scale:.64, r:.64, hp:540, dmg:44, spd:1.7, ai:'slammer', gold:[6,10], xp:6, cost:4.5, enrage:1, recolor:{h:.1,s:.2,l:.5}, debris:'#4a4a50' },
  obgargoyle:{ n:'黑曜石像鬼', model:'monsters/hywirl', scale:.55, r:.52, hp:330, dmg:36, spd:2.8, ai:'charger', gold:[4,8], xp:4, cost:3.5, fly:.4, recolor:{h:.4,s:.4,l:.5}, debris:'#2a3a34' },
  gladiator:{ n:'不死角鬥士', model:'sk_warrior', scale:.68, r:.46, hp:220, dmg:32, spd:2.7, ai:'charger', gold:[4,7], xp:3, cost:2.4, tint:'#d8a070', wr:'w_blade', debris:'#b08860' },

  // 首領（phases：血量門檻，到了就鎖血轉階段；phase：演出，js/chapter2.js 的 PH_ACT）
  goblinking:{ n:'廢鐵之王 · 咕嚕達', model:'monsters/dino', scale:1.3, r:1.2, hp:5400, dmg:39, spd:1.9, ai:'boss', boss:1, gold:[100,130], recolor:{h:.08,s:.6,l:.8}, bolt:'#ff6a2a', minion:'goblin', debris:'#8a7a6a', moves:['bombs','charge','slam','bombs','nova','summon'],
             phases:[.66,.33], phase:'rails', phaseHint:'礦車失控，站到沒有鐵軌的地方', quotes:['「放車！全部放車！」','「剎車？什麼剎車？」'] },
  stardragon:{ n:'星骸古龍 · 賽勒斯', model:'monsters/dino', scale:1.4, r:1.25, hp:7200, dmg:45, spd:2, ai:'boss', boss:1, gold:[140,170], recolor:{h:.62,s:.6,l:1.1}, bolt:'#9fe6ff', minion:'comet', debris:'#9fb0e0', moves:['starfall','nova','gravity','charge','starfall','summon'],
             phases:[.66,.33], phase:'constel', phaseHint:'星座亮起，站到連線之外', quotes:['「你也是墜落的東西。」','「看，那是你死去的那顆星。」'] },
  boneking:{ n:'遺忘之王 · 奧德里安', model:'sk_warrior', scale:1.5, r:1.15, hp:8600, dmg:49, spd:2.1, ai:'boss', boss:1, gold:[200,240], tint:'#c8b070', bolt:'#9dff6a', minion:'royalguard', debris:'#6a5a3a', moves:['cleave','swords','charge','nova','cleave','swords','summon'],
             phases:[.7,.4,.15], phase:'decree', phaseHint:'聽從王令：停步就別動，奔走就別停', quotes:['「跪下。這是命令。」','「我忘了你的名字。你自己還記得嗎？」','「……我記得。我一直都記得。」'] },
  pharaoh: { n:'沉沙之王 · 安卡圖', model:'sk_warrior', scale:1.4, r:1.1, hp:6300, dmg:42, spd:1.9, ai:'boss', boss:1, gold:[120,150], tint:'#ffd070', bolt:'#ffe08a', minion:'scarab', debris:'#d8c89a', moves:['sunray','nova','slam','pits','sunray','summon'],
             phases:[.66,.33], phase:'storm', phaseHint:'沙暴來襲，躲到石柱背風面', quotes:['「讓風記住你。」','「我只是在午睡。」'] },
  hydra:   { n:'沼淵之母 · 墨薩拉', model:'monsters/dino', scale:1.35, r:1.2, hp:4600, dmg:36, spd:1.7, ai:'boss', boss:1, gold:[80,110], recolor:{h:.27,s:.8,l:.8}, bolt:'#b0ff3a', minion:'bogling', moves:['breath','nova','slam','breath','summon'],
             phases:[.66,.33], phase:'submerge', phaseHint:'毒潮將淹沒一切，站進光圈', quotes:['「沉下來……」','「三張嘴都餓了。」'] },
  warden:  { n:'墓窖看守者 · 葛雷文', model:'sk_warrior', scale:1.35, r:1.0, hp:1800, dmg:22, spd:1.9, ai:'boss', boss:1, gold:[30,40], eye:'#ff3a2a', wr:'w_axe', wl:'w_shield', bolt:'#9dff6a', minion:'ghoul', moves:['nova','slam','charge','summon'], phases:[.5], phase:'march', phaseHint:'亡者列隊衝過，站到沒有光的通道', quotes:['「列隊。」'] },
  inquis:  { n:'緋紅大審判官 · 瓦倫', model:'knight', scale:1.3, r:1.0, hp:2400, dmg:26, spd:2.0, ai:'boss', boss:1, gold:[45,60], show:['2H_Sword'], tint:'#ff7a70', bolt:'#ffe08a', minion:'zealot', moves:['nova','slam','charge','summon'], phases:[.5], phase:'judge', phaseHint:'光柱交替落下，踩在空格上', quotes:['「跪下，接受審判！」'] },
  mushking:{ n:'腐林之主 · 蕈王', model:'monsters/mushking', scale:1.15, r:1.0, hp:2600, dmg:28, spd:1.8, ai:'boss', boss:1, gold:[55,70], bolt:'#b0ff3a', minion:'mushnub', moves:['spores','nova','slam','summon'], phases:[.5], phase:'bloom', phaseHint:'9 秒內打碎菌心，否則他會回血', quotes:['「森林會餵飽我。」'] },
  wyrm:    { n:'霜脊巨龍 · 寒牙', model:'monsters/dino', scale:1.25, r:1.1, hp:2900, dmg:32, spd:2.1, ai:'boss', boss:1, gold:[70,90], recolor:{h:.57,s:.6,l:1.15,add:.06}, emis:'#0a1a2a', bolt:'#9fe6ff', minion:'icemin', moves:['nova','charge','slam','summon'], phases:[.66,.33], phase:'strafe', phaseHint:'冰息橫掃，躲進空隙', quotes:['寒牙振翅升空','「百年的寒冬。」'] },
  demonR:  { n:'炎魔 · 卡札', model:'monsters/demon', scale:1.1, r:1.0, hp:1800, dmg:34, spd:2.2, ai:'boss', boss:1, twin:'demonB', gold:[45,55], bolt:'#ff6a2a', minion:'imp', moves:['nova','charge','slam'], phases:[.5], phase:'halves', phaseHint:'半場輪流爆發，左右換邊', quotes:['「燒盡這一側！」'] },
  demonB:  { n:'霜魔 · 維薩', model:'monsters/bluedemon', scale:1.1, r:1.0, hp:1800, dmg:30, spd:2.0, ai:'boss', boss:1, twin:'demonR', gold:[45,55], bolt:'#6ad8ff', minion:'imp', moves:['nova','slam','summon'], phases:[.5], phase:'halves', phaseHint:'半場輪流爆發，左右換邊', quotes:['「凍住這一側！」'] }
};

/* ---------- 怪物詞綴 ----------
 * 菁英怪一定有 1–2 個；困難、地獄難度的一般怪也有機率出現；每波另有機率出現「勇者」小怪（RULES.champ） */
D.AFFIXES = {
  berserk: { n:'狂暴', col:'#ff5a3a', d:'攻擊與移動速度提高 50%' },
  split:   { n:'分裂', col:'#9dff6a', d:'死亡時分裂成兩隻較弱的分身' },
  shield:  { n:'護盾', col:'#7df9ff', d:'護盾吸收相當於 30% 生命的傷害' },
  toxic:   { n:'劇毒', col:'#b0ff3a', d:'走過的地方留下毒圈' },
  blink:   { n:'傳送', col:'#c38cff', d:'受到攻擊時有機率瞬間移動' },
  // 招式詞條：效果在 js/affix.js 的 AF_ACT
  molten:  { n:'熔火', col:'#ff8a3a', d:'走過留下火焰，死後一秒爆炸，記得離開屍體' },
  frozen:  { n:'冰爆', col:'#9fe6ff', d:'在你周圍丟出三顆冰彈，炸到會受傷並減速' },
  arcane:  { n:'秘法', col:'#d08aff', d:'放出旋轉的光束，順著轉動方向走就能躲開' },
  storm:   { n:'雷擊', col:'#8fb4ff', d:'挨打時向四周噴出電球' },
  magnet:  { n:'磁吸', col:'#c070ff', d:'每隔幾秒把你拉到身邊' },
  vampire: { n:'嗜血', col:'#ff5a5a', d:'打到你時回復 20% 生命' },
  horn:    { n:'號令', col:'#ffd04a', d:'讓附近的同伴動作加快 40%，優先擊殺' }
};
D.AFFIX_BASE=['berserk','split','shield','toxic','blink'];
D.AFFIX_SKILL=['molten','frozen','arcane','storm','magnet','vampire','horn'];

/* 菁英怪：生命、傷害、體型倍率 */
D.ELITE = { hp:5, dmg:1.25, scale:1.35, xp:15, gold:[8,14] };

})(window.POF_DATA);
