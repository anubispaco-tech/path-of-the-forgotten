/* 被遺忘者之路：章節、素材關、難度、房間事件
 * 主線章節：30 間小房間（第 5、15、25 間事件房，第 10、20 間菁英房，第 30 間首領），規則在 rules.js
 * pool：戰鬥房會出現的怪物與權重；late：第 12 間以後加入的怪物
 * elite：菁英房的菁英候選；boss：首領（陣列代表雙首領）
 * reward：通關獎勵；first：首次通關額外獎勵與解鎖
 * 素材關：6 間房，最後一間是菁英；每天可打或掃蕩 3 次 */
'use strict';
(function(D){

D.STAGES = [
  { id:'c1', type:'main', ch:'第一章', name:'灰燼墓窖', theme:'crypt', lv:1, req:null,
    desc:'你在墓窖深處甦醒，瘟疫的低語仍在腦中迴盪。斬斷它，走出去。',
    pool:[['ghoul',5],['necro',2],['guard',2]], late:[['guard',1]], elite:['guard','necro'], boss:'warden',
    reward:{ xp:240, gold:150, shards:8, gear:1 },
    first:{ crystals:60, unlock:['act:burst'], text:'解鎖主動技「靈魂爆發」、第二章、聖團金庫' } },
  { id:'c2', type:'main', ch:'第二章', name:'緋紅修道院', theme:'abbey', lv:4, req:'c1',
    desc:'活人的聖團把一切亡者視為瘟疫。他們不會聽你解釋。',
    pool:[['zealot',3],['priest',2],['assassin',2],['ranger',2]], late:[['fanatic',2],['barb',1]], elite:['fanatic','barb','priest'], boss:'inquis',
    reward:{ xp:540, gold:300, shards:14, gear:2 },
    first:{ crystals:90, unlock:['slot:neck','act:march'], text:'解鎖項鍊欄、主動技「亡者行軍」、第三章、符文祭壇' } },
  { id:'c3', type:'main', ch:'第三章', name:'腐化林地', theme:'grove', lv:7, req:'c2',
    desc:'瘟疫滲進了森林。樹在枯死，菇類卻長得比人還高。',
    pool:[['mushnub',4],['ghost',3],['ghoul',2]], late:[['hywirl',2],['necro',1]], elite:['hywirl','ghost','mushnub'], boss:'mushking',
    reward:{ xp:1030, gold:480, shards:20, gear:2 },
    first:{ crystals:120, unlock:['sys:runes','act:blizzard'], text:'解鎖符文系統、主動技「寒冬風暴」、第四章、魂晶礦坑' } },
  { id:'c4', type:'main', ch:'第四章', name:'銀霜之巔', theme:'frost', lv:10, req:'c3',
    desc:'山巔的寒風把骨頭凍得發白。巨龍在雪裡沉睡了一百年。',
    pool:[['icemin',4],['iceguard',2],['frostghost',2]], late:[['golem',1]], elite:['golem','iceguard','frostghost'], boss:'wyrm',
    reward:{ xp:2420, gold:700, shards:28, gear:3 },
    first:{ crystals:160, unlock:['slot:act2','act:step'], text:'解鎖主動技第二格、主動技「幽影步」、第五章' } },
  { id:'c5', type:'main', ch:'第五章', name:'魔淵祭壇', theme:'abyss', lv:14, req:'c4',
    desc:'瘟疫的源頭不在人間。兩位魔王守著祭壇，等著收割亡魂。',
    pool:[['imp',4],['necro',2],['assassin',2],['barb',1]], late:[['hywirl',1],['golem',1],['ghost',1]], elite:['barb','golem','hywirl'], boss:['demonR','demonB'],
    reward:{ xp:3890, gold:1000, shards:36, gear:3 },
    first:{ crystals:220, unlock:['diff:x'], text:'解鎖地獄難度、第二塊大陸「瘴霧大陸」' } },
  // cont:2 = 第二塊大陸；無盡骨塔只輪替第一塊大陸的五章，舊的骨塔進度不受影響
  { id:'c6', type:'main', cont:2, ch:'第六章', name:'瘴氣沼澤', theme:'swamp', lv:18, req:'c5',
    desc:'大陸另一邊的水是綠的。沉在底下的人，至今還在往上爬。',
    pool:[['bogling',5],['wasp',2],['hexer',2],['toad',2]], late:[['brute',2],['ghost',1]], elite:['brute','toad','hexer'], boss:'hydra',
    reward:{ xp:5600, gold:1350, shards:46, gear:3 },
    first:{ crystals:260, unlock:['act:miasma'], text:'解鎖主動技「瘴毒沼地」、第七章' } },
  { id:'c7', type:'main', cont:2, ch:'第七章', name:'地底哥布林城', theme:'goblin', lv:22, req:'c6',
    desc:'山是空的。裡面住著一群把什麼都拆開、再裝錯回去的傢伙。',
    pool:[['goblin',6],['bomber',2],['gshaman',2],['rider',2]], late:[['scrapbot',2],['mimic',1]], elite:['scrapbot','rider','mimic'], boss:'goblinking',
    reward:{ xp:7600, gold:1750, shards:58, gear:3 },
    first:{ crystals:300, unlock:['slot:act3'], text:'解鎖主動技第三格' } },
  { id:'c8', type:'main', cont:2, ch:'第八章', name:'沉沙神殿', theme:'desert', lv:26, req:'c7',
    desc:'沙子底下埋著一位國王。他把死亡當成午睡，而你剛好把他吵醒。',
    pool:[['scarab',5],['mummy',3],['sandpriest',3],['dustdevil',3]], late:[['blackscarab',3],['sandgolem',2]], elite:['sandgolem','blackscarab','mummy'], boss:'pharaoh',
    reward:{ xp:10000, gold:2200, shards:72, gear:4 },
    first:{ crystals:340, unlock:['act:vortex'], text:'解鎖主動技「流沙漩渦」、第九章' } },
  { id:'c9', type:'main', cont:2, ch:'第九章', name:'墜星浮島', theme:'sky', lv:30, req:'c8',
    desc:'天空破了一個洞，島從那裡掉下來，掉到一半忘了要落地。',
    pool:[['stargoyle',5],['comet',2],['astromancer',2],['skyknight',3]], late:[['marblegolem',2]], elite:['marblegolem','skyknight','astromancer'], boss:'stardragon',
    reward:{ xp:12800, gold:2700, shards:88, gear:4 },
    first:{ crystals:380, unlock:['act:starlight'], text:'解鎖主動技「星光祝福」、第十章' } },
  { id:'c10', type:'main', cont:2, ch:'第十章', name:'亡者王座', theme:'throne', lv:34, req:'c9',
    desc:'所有的低語都來自這裡。坐在上面的人，認得你。',
    pool:[['bonehound',5],['royalguard',3],['banshee',2],['courtnec',1]], late:[['obgargoyle',2],['headsman',2]], elite:['headsman','royalguard','obgargoyle'], boss:'boneking',
    reward:{ xp:16500, gold:3300, shards:105, gear:5 },
    first:{ crystals:500, unlock:['act:crown'], text:'解鎖主動技「王者號令」、稱號「遺忘者之王」' } },

  { id:'tw', type:'tower', ch:'骨塔', name:'無盡骨塔', theme:'crypt', lv:1, req:'c1',
    desc:'墓窖邊緣的骨塔沒有盡頭。每十層一位守塔首領，越往上，亡者越強。' },

  { id:'ar', type:'arena', ch:'競技場', name:'亡者競技場', theme:'arena', lv:16, req:'c5', desc:'' },

  { id:'m1', type:'mat', ch:'素材', name:'骨塚', theme:'grave', lv:1, req:null, loot:'shards',
    desc:'無主的骨頭堆成山。骨片用來強化裝備。',
    pool:[['ghoul',4],['necro',2],['guard',1]], elite:['guard'], reward:{ xp:40, gold:20, shards:18 } },
  { id:'m2', type:'mat', ch:'素材', name:'聖團金庫', theme:'vault', lv:3, req:'c1', loot:'gold',
    desc:'緋紅聖團搜刮來的金幣，現在歸亡者所有。',
    pool:[['zealot',3],['priest',2],['assassin',2]], elite:['fanatic'], reward:{ xp:60, gold:220, shards:3 } },
  { id:'m3', type:'mat', ch:'素材', name:'符文祭壇', theme:'runes', lv:6, req:'c2', loot:'dust',
    desc:'古老的符文還在發光。打碎守衛，帶走它們。',
    pool:[['necro',3],['ghost',2],['priest',2]], elite:['ghost'], reward:{ xp:90, gold:60, dust:40, rune:1 } },
  { id:'m4', type:'mat', ch:'素材', name:'魂晶礦坑', theme:'mine', lv:9, req:'c3', loot:'crystals',
    desc:'亡魂凝結成的晶體。抽卡用的魂晶從這裡來。',
    pool:[['icemin',3],['frostghost',2],['mushnub',2]], elite:['golem'], reward:{ xp:120, gold:80, crystals:25 } }
];

/* ---------- 難度 ----------
 * 通關普通解鎖困難；困難通關、且第五章普通通關後解鎖地獄
 * count：怪物數量倍率（局內經驗會等比例攤薄，不會因為怪多就升太快）
 * spd：怪物移動與彈速倍率；heal：營火、魂火泉、升級回血倍率；waveP：多波次機率 */
D.DIFFS = [
  { id:'n', n:'普通', hp:1,   dmg:1,   loot:1,   affix:0,   count:1,    spd:1,    heal:1,   waveP:.45, col:'#c9c2b0' },
  { id:'h', n:'困難', hp:1.5, dmg:1.35,loot:1.6, affix:.3,  count:1.25, spd:1.08, heal:.85, waveP:.6,  col:'#ffa53a' },
  { id:'x', n:'地獄', hp:2.2, dmg:1.8, loot:2.4, affix:.6,  count:1.55, spd:1.16, heal:.65, waveP:.75, col:'#ff4a4a', mythic:true },
  // 夢魘：地獄之後的可疊階難度；數值由 RULES.nightmare 依階數算出（js/nightmare.js）
  { id:'m', n:'夢魘', hp:3,   dmg:2.2, loot:2.5, affix:.6,  count:1.55, spd:1.16, heal:.65, waveP:.75, col:'#d86aff', mythic:true }
];

/* ---------- 房間事件（第 5、15、25 間） ---------- */
D.EVENTS = [
  { id:'fire',   n:'亡者營火', d:'回復生命，或汲取力量',           col:'#9dff6a', w:3 },
  { id:'shop',   n:'骸骨商人', d:'用局內金幣購買技能與補給',         col:'#e2b84d', w:3 },
  { id:'curse',  n:'詛咒祭壇', d:'獲得傳說技能，但要承受一個詛咒',   col:'#ff4a6a', w:2 },
  { id:'well',   n:'魂火泉',   d:'讓一個已學會的技能再升一級',       col:'#7df9ff', w:2 },
  { id:'chest',  n:'寶箱房',   d:'金幣、骨片，或一件帶回營地的裝備', col:'#ffd76a', w:2 },
  { id:'ritual', n:'儀式挑戰', d:'限時擊敗強敵，成功獲得傳說技能',   col:'#c38cff', w:2 }
];

/* 詛咒祭壇的負面效果 */
D.CURSES = [
  { id:'c_hp',   n:'血肉枯萎', d:'最大生命 -15%' },
  { id:'c_def',  n:'脆骨',     d:'受到的傷害 +15%' },
  { id:'c_heal', n:'冷火',     d:'回復效果 -50%' },
  { id:'c_spd',  n:'沉重',     d:'移動速度 -12%' }
];

/* 骸骨商人的價格（局內金幣） */
D.SHOP = { perk:[40,70,110,180], potion:30, reroll:25 };

})(window.POF_DATA);
