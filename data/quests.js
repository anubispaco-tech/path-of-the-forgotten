/* 被遺忘者之路：世界地圖、區域 NPC、任務線
 * D.WORLD.nodes：地圖節點（x, y 為 0–100 / 0–150 的座標），stage 對應 D.STAGES 的 id
 * D.NPCS：每區一位 NPC，face 是 0x72 素材圖上 16×28 角色的左上角座標
 * D.QUESTS：依區域串成任務線，前一個完成才出現下一個
 *   type：kill（擊殺指定怪，k 為怪物 key 陣列，st 限定關卡）、elite（擊敗菁英）、boss（擊敗該章首領）
 *         clear（通關，diff 指定難度以上）、streak（單局連殺達 n）、event（進入指定事件房）
 *         nohit（無傷清完一間戰鬥房）、rooms（累計清房）
 *   reward：xp 帳號經驗、gold、shards、dust、crystals */
'use strict';
(function(D){

D.WORLD = {
  name:'亡者之境',
  nodes:[
    { id:'c1', x:22, y:128, icon:'crypt' },
    { id:'m1', x:48, y:136, icon:'bones' },
    { id:'c2', x:70, y:108, icon:'abbey' },
    { id:'m2', x:88, y:126, icon:'vault' },
    { id:'c3', x:34, y:84,  icon:'grove' },
    { id:'m3', x:12, y:98,  icon:'runes' },
    { id:'c4', x:66, y:52,  icon:'peak' },
    { id:'m4', x:88, y:70,  icon:'mine' },
    { id:'c5', x:30, y:22,  icon:'abyss' },
    { id:'tw', x:7,  y:117, icon:'tower' }
  ],
  // 主線道路（依序連起來）與支線（素材關）
  road:['c1','c2','c3','c4','c5'],
  side:[['c1','m1'],['c2','m2'],['c3','m3'],['c4','m4'],['c1','tw']]
};

// 第二塊大陸；soon：還沒開放的地點
D.WORLD2 = {
  name:'瘴霧大陸', map:'map2',
  nodes:[ { id:'c6', x:64, y:110, icon:'grove' }, { id:'c7', x:30, y:88, icon:'mine' }, { id:'c8', x:77, y:68, icon:'tower' }, { id:'c9', x:22, y:56, icon:'runes' }, { id:'c10', x:62, y:22, icon:'tower' }, { id:'ar', x:26, y:120, icon:'bones' } ], road:['c6','c7','c8','c9','c10'], side:[['c6','ar']],
  soon:[]
};

D.NPCS = {
  dorn:  { n:'守墓人 多恩',   face:[128,260], col:'#e2b84d', where:'c1' },
  aldric:{ n:'叛逃者 艾德里克', face:[128,68],  col:'#7df9ff', where:'c2' },
  sylva: { n:'德魯伊 希爾瓦', face:[128,4],   col:'#8fe36a', where:'c3' },
  khass: { n:'旅者 卡薩',     face:[128,196], col:'#5affe6', where:'c4' },
  morv:  { n:'老巫師 莫維',   face:[128,132], col:'#c38cff', where:'c5' },
  mela:  { n:'擺渡婆 梅萊',   face:[128,4],   col:'#a8ff5a', where:'c6' },
  pika:  { n:'機械師 琵卡',   face:[128,196], col:'#ffa04a', where:'c7' },
  nefra: { n:'盜墓學者 奈芙拉', face:[128,36], col:'#ffd070', where:'c8' },
  elian: { n:'觀星隱士 埃利安', face:[128,132], col:'#9fd0ff', where:'c9' },
  barnaby:{ n:'老管家 巴納比', face:[128,260], col:'#7dffa8', where:'c10' }
};

D.QUESTS = [
  /* ---------- 第一章 灰燼墓窖：守墓人 多恩 ---------- */
  { id:'q1a', npc:'dorn', t:'醒來的骨頭', type:'kill', k:['ghoul'], st:'c1', n:20,
    say:'喔？又一具骨頭站起來了。別緊張，我只是看門的。墓窖裡的瘟疫骷髏越來越多，幫我清掉一些，我就告訴你怎麼出去。',
    done:'不錯的身手，看來你生前不是普通人。', reward:{ xp:120, gold:120 } },
  { id:'q1b', npc:'dorn', t:'術士的低語', type:'kill', k:['necro'], st:'c1', n:8,
    say:'那些瘟疫術士在對死者說話——包括你。你腦中的低語就是他們搞的鬼。讓他們閉嘴。',
    done:'低語變小了吧？我就說。', reward:{ xp:160, shards:10 } },
  { id:'q1c', npc:'dorn', t:'守門人', type:'boss', st:'c1', n:1,
    say:'墓窖的看守者葛雷文擋在出口。他守了這扇門三百年，從沒讓任何東西出去。你會是第一個。',
    done:'葛雷文倒了……三百年了，那扇門第一次打開。', reward:{ xp:240, crystals:30 } },
  { id:'q1d', npc:'dorn', t:'骨塚的收穫', type:'clear', st:'m1', n:1,
    say:'外頭的骨塚堆滿無主的骨頭。拿些回來，你的武器需要磨一磨。',
    done:'這些骨片夠你用一陣子了。', reward:{ xp:120, shards:20 } },
  { id:'q1e', npc:'dorn', t:'不死的手感', type:'streak', n:10,
    say:'最後一課：別停下來。一口氣砍倒十個，你就會明白亡者為什麼不需要休息。',
    done:'去吧。往東走，緋紅修道院的人會來找你麻煩——他們找每個亡者的麻煩。', reward:{ xp:200, crystals:40 } },

  /* ---------- 第二章 緋紅修道院：叛逃者 艾德里克 ---------- */
  { id:'q2a', npc:'aldric', t:'緋紅的盲信', type:'kill', k:['zealot','fanatic'], st:'c2', n:30,
    say:'別拔劍，亡者。我曾是緋紅聖團的騎士，直到我看見他們把活著的村民也當成瘟疫燒掉。他們不會聽你解釋，所以——別解釋。',
    done:'他們的衛兵少了一半，祈禱聲也小了。', reward:{ xp:300, gold:250 } },
  { id:'q2b', npc:'aldric', t:'沉默的牧師', type:'kill', k:['priest'], st:'c2', n:12,
    say:'牧師會治療衛兵，讓戰鬥沒完沒了。先打倒他們。',
    done:'沒有牧師，那些衛兵就只是血肉。', reward:{ xp:300, shards:16 } },
  { id:'q2c', npc:'aldric', t:'金庫的帳本', type:'clear', st:'m2', n:1,
    say:'聖團的金庫藏著他們搜刮來的財寶。把它搬空——那本來就不是他們的。',
    done:'哈！我等這一天很久了。', reward:{ xp:260, gold:400 } },
  { id:'q2d', npc:'aldric', t:'大審判官', type:'boss', st:'c2', n:1,
    say:'大審判官瓦倫下令燒了我的家鄉。我打不過他……但你是亡者，你不怕火。',
    done:'他倒下時喊的是「瘟疫在北方」。也許他知道些什麼。', reward:{ xp:420, crystals:50 } },
  { id:'q2e', npc:'aldric', t:'無瑕的步伐', type:'nohit', st:'c2', n:3,
    say:'聖團的騎士以無傷凱旋為榮。讓他們看看，亡者也能做到——在修道院裡無傷清完三間房。',
    done:'北方的森林在腐爛。瓦倫說得沒錯，源頭在更遠的地方。', reward:{ xp:360, crystals:50 } },

  /* ---------- 第三章 腐化林地：德魯伊 希爾瓦 ---------- */
  { id:'q3a', npc:'sylva', t:'過大的菇', type:'kill', k:['mushnub'], st:'c3', n:40,
    say:'亡者……你身上有瘟疫的味道，但不是你的錯。森林病了。這些菇不該長這麼大、更不該會走路。',
    done:'孢子少了，樹在呼吸。', reward:{ xp:480, shards:24 } },
  { id:'q3b', npc:'sylva', t:'林中怨魂', type:'kill', k:['ghost','hywirl'], st:'c3', n:25,
    say:'死在林子裡的旅人沒能安息，他們的怨魂困在風裡。送他們走。',
    done:'風安靜了。謝謝你。', reward:{ xp:480, dust:20 } },
  { id:'q3c', npc:'sylva', t:'營火旁的故事', type:'event', e:['fire','well'], st:'c3', n:2,
    say:'在林子裡找到亡者營火或魂火泉，坐下來聽聽森林的聲音。你會懂的。',
    done:'你聽見了嗎？根在哭。蕈王把瘟疫種進了土裡。', reward:{ xp:400, crystals:40 } },
  { id:'q3d', npc:'sylva', t:'腐林之主', type:'boss', st:'c3', n:1,
    say:'蕈王就在林子中心。他不是瘟疫的源頭，只是吃得最飽的那一個。',
    done:'他的孢子裡有冰——是從山上被風吹下來的。', reward:{ xp:640, crystals:60 } },
  { id:'q3e', npc:'sylva', t:'符文的回聲', type:'clear', st:'m3', n:2,
    say:'祭壇上的符文記得古老的力量。帶兩次回來，我教你怎麼用。',
    done:'把符文嵌進裝備裡，它們會回應你。往北，去銀霜之巔。', reward:{ xp:520, dust:40 } },

  /* ---------- 第四章 銀霜之巔：旅者 卡薩 ---------- */
  { id:'q4a', npc:'khass', t:'凍骨', type:'kill', k:['icemin','iceguard'], st:'c4', n:50,
    say:'嘶……冷血的我在這裡也快凍僵了。山上的骨頭都被寒氣喚醒，跟你一樣——但它們沒有你的腦子。',
    done:'路清出來了，我可以繼續往上走。', reward:{ xp:900, gold:600 } },
  { id:'q4b', npc:'khass', t:'雪中魔像', type:'elite', st:'c4', n:3,
    say:'菁英守衛把山路堵住了。擊敗三個，讓商隊能通過。',
    done:'商隊會記得你的名字——如果你有名字的話。', reward:{ xp:900, crystals:60 } },
  { id:'q4c', npc:'khass', t:'魂晶礦脈', type:'clear', st:'m4', n:2,
    say:'礦坑裡的魂晶是凍結的靈魂。挖出來，它們會給你力量……也許還能讓它們解脫。',
    done:'這些晶體在你手裡發光，它們認得你。', reward:{ xp:700, crystals:80 } },
  { id:'q4d', npc:'khass', t:'百年沉睡', type:'boss', st:'c4', n:1,
    say:'霜脊巨龍寒牙睡了一百年。瘟疫把牠吵醒了，現在牠的吐息會把整座山變成墳場。',
    done:'巨龍的心臟裡有一塊燒焦的符文……魔淵的味道。', reward:{ xp:1200, crystals:100 } },
  { id:'q4e', npc:'khass', t:'雪崩', type:'streak', n:50,
    say:'山上的人說，真正的戰士能像雪崩一樣一路衝下去。單局連殺五十，讓我看看。',
    done:'雪崩！哈哈！去魔淵吧，亡者——那裡沒有雪，只有火。', reward:{ xp:1000, crystals:100 } },

  /* ---------- 第五章 魔淵祭壇：老巫師 莫維 ---------- */
  { id:'q5a', npc:'morv', t:'小鬼的狂歡', type:'kill', k:['imp'], st:'c5', n:60,
    say:'啊，你終於來了。我研究瘟疫六十年，答案一直在這裡：兩個魔王在收割亡魂。小鬼是他們的收割者。',
    done:'它們會再生，但至少現在安靜了。', reward:{ xp:1400, gold:900 } },
  { id:'q5b', npc:'morv', t:'深淵的試煉', type:'event', e:['ritual'], st:'c5', n:1,
    say:'祭壇旁的儀式能證明你的靈魂夠強。完成一次儀式挑戰。',
    done:'你的靈魂……比我想的還要古老。', reward:{ xp:1400, crystals:100 } },
  { id:'q5c', npc:'morv', t:'雙子魔王', type:'boss', st:'c5', n:1,
    say:'炎魔卡札與霜魔維薩。打倒他們，瘟疫的低語會永遠停止——至少在這片大陸上。',
    done:'低語……停了。你可以記起自己的名字了嗎？', reward:{ xp:2000, crystals:150 } },
  { id:'q5d', npc:'morv', t:'困難的回聲', type:'clear', st:'c5', diff:'h', n:1,
    say:'魔王的殘響還在。用困難的方式再打倒他們一次，確認他們不會回來。',
    done:'殘響消散了。地獄的大門在你面前打開——如果你敢的話。', reward:{ xp:2400, crystals:150 } },
  { id:'q5e', npc:'morv', t:'地獄行者', type:'clear', diff:'x', n:1,
    say:'最後一件事。去任何一章，用地獄難度通關。只有真正被遺忘的人，才敢走那條路。',
    done:'被遺忘者之路的盡頭……其實是另一條路的起點。大陸的另一邊還有東西在等你。', reward:{ xp:3000, crystals:250 } },

  /* ---------- 第六章 瘴氣沼澤：擺渡婆 梅萊 ---------- */
  { id:'q6a', npc:'mela', t:'水面下的手', type:'kill', k:['bogling'], st:'c6', n:80,
    say:'別看水面，孩子。我瞎了，所以活到現在。底下那些人都是看了一眼才下去的。讓他們躺回去吧。',
    done:'水聲變輕了。他們謝謝你——大概吧。', reward:{ xp:1800, gold:1200 } },
  { id:'q6b', npc:'mela', t:'嗡嗡聲', type:'kill', k:['wasp','hexer'], st:'c6', n:60,
    say:'巫醫養蜂，蜂採毒，毒再餵給沼澤。你從中間打斷它，我的船才划得動。',
    done:'安靜多了。我聽得見岸在哪裡了。', reward:{ xp:1800, dust:80 } },
  { id:'q6c', npc:'mela', t:'站得起來的泥巴', type:'elite', st:'c6', n:3,
    say:'有些泥巴吃了太多骨頭，學會走路了。打碎三隻大的。',
    done:'泥巴就該是泥巴。', reward:{ xp:2100, shards:60 } },
  { id:'q6d', npc:'mela', t:'沼淵之母', type:'boss', st:'c6', n:1,
    say:'墨薩拉有三張嘴，一張說謊，一張唱歌，一張吃人。她潛下去的時候，跟著光站，別跟著歌走。',
    done:'三張嘴都閉上了。原來這片沼澤的夜晚是有星星的……你幫我看一眼，是嗎？', reward:{ xp:2800, crystals:180 } },
  { id:'q6e', npc:'mela', t:'再渡一次', type:'clear', st:'c6', diff:'h', n:1,
    say:'她會再長出來，頭總是會長出來的。用困難的方式再走一趟，我就載你去山的那一邊。',
    done:'上船吧。山裡有打鐵聲，聽起來不像人在打。', reward:{ xp:3200, crystals:200 } },

  /* ---------- 第七章 地底哥布林城：機械師 琵卡 ---------- */
  { id:'q7a', npc:'pika', t:'員工離職潮', type:'kill', k:['goblin'], st:'c7', n:100,
    say:'嘿骨頭先生！別打我，我辭職了！老闆把整座城改成一台大機器，每天都有人被捲進去。你幫我讓他們「下班」好不好？',
    done:'安靜到可以聽見齒輪聲了。我好久沒聽到齒輪聲了。', reward:{ xp:2400, gold:1600 } },
  { id:'q7b', npc:'pika', t:'引信太短', type:'kill', k:['bomber','gshaman'], st:'c7', n:70,
    say:'爆破手的引信是我設計的！三秒！結果他們嫌慢，剪到一秒。拜託你去沒收。',
    done:'你看，剪得亂七八糟。我就說吧。', reward:{ xp:2400, dust:110 } },
  { id:'q7c', npc:'pika', t:'保固過期', type:'elite', st:'c7', n:4,
    say:'那些大台的機兵早就過保固了，會自己亂砍。拆掉四台，零件歸我，工錢歸你！',
    done:'哇，這顆螺絲還是新的！', reward:{ xp:2800, shards:80 } },
  { id:'q7d', npc:'pika', t:'廢鐵之王', type:'boss', st:'c7', n:1,
    say:'老闆咕嚕達坐在他的鍋爐機甲裡，一緊張就把所有礦車放出來。站在沒有鐵軌的地方，他就拿你沒辦法。',
    done:'他逃走的時候還在喊加班。', reward:{ xp:3600, crystals:220 } },
  { id:'q7e', npc:'pika', t:'壓力測試', type:'clear', st:'c7', diff:'h', n:1,
    say:'我把他的機甲修好了——開玩笑的！是他自己又修好了。用困難模式幫我再測一次。',
    done:'測試通過！往沙漠的隧道通了，下面有很老、很老的東西在走路。', reward:{ xp:4000, crystals:240 } },

  /* ---------- 第八章 沉沙神殿：盜墓學者 奈芙拉 ---------- */
  { id:'q8a', npc:'nefra', t:'學術性除蟲', type:'kill', k:['scarab','blackscarab'], st:'c8', n:120,
    say:'小聲一點。我是學者，不是盜墓的——差別在於我會做筆記。聖甲蟲把我的筆記吃了，請你處理一下。',
    done:'謝謝。我決定改用石板寫。', reward:{ xp:3000, gold:2000 } },
  { id:'q8b', npc:'nefra', t:'請再死一次', type:'kill', k:['mummy'], st:'c8', n:70,
    say:'木乃伊倒下以後會再爬起來。文獻說，趁他們還躺著的時候再打一次就好。文獻沒說作者後來怎麼了。',
    done:'所以文獻是對的。我把作者的名字補上去。', reward:{ xp:3000, dust:130 } },
  { id:'q8c', npc:'nefra', t:'會走路的石頭', type:'elite', st:'c8', n:4,
    say:'守衛的石像會動，嚴格來說這是一項重大發現。但它們一直想踩死發現者。',
    done:'碎片我帶走，論文上會寫你的名字。你有名字嗎？', reward:{ xp:3400, shards:95 } },
  { id:'q8d', npc:'nefra', t:'沉沙之王', type:'boss', st:'c8', n:1,
    say:'安卡圖一生氣就會叫來沙暴。壁畫上每個活下來的人都站在柱子後面。記得，是「後面」。',
    done:'他又躺回去了。我把棺蓋推上，這次推緊一點。', reward:{ xp:4400, crystals:260 } },
  { id:'q8e', npc:'nefra', t:'同儕審查', type:'clear', st:'c8', diff:'h', n:1,
    say:'只成功一次的實驗不算數。用困難的方式再做一次，我才能發表。',
    done:'發表了！天空裡有座島一直在看我們，下次去那裡。', reward:{ xp:4800, crystals:280 } },

  /* ---------- 第九章 墜星浮島：觀星隱士 埃利安 ---------- */
  { id:'q9a', npc:'elian', t:'掉下來的雕像', type:'kill', k:['stargoyle','comet'], st:'c9', n:140,
    say:'別抬頭看我，抬頭看天。我瞎了三十年，還是知道今晚少了幾顆星——它們掉下來以後長出了翅膀，請把它們送走。',
    done:'天空安靜一點了。你的腳步聲也是。', reward:{ xp:3800, gold:2600 } },
  { id:'q9b', npc:'elian', t:'錯的星圖', type:'kill', k:['astromancer'], st:'c9', n:50,
    say:'那些戴面具的人以為自己在讀星象，其實是星星在讀他們。撕掉他們的星圖。',
    done:'圖上標了一個沒有星星的位置。那裡寫著你的——算了，下次再說。', reward:{ xp:3800, dust:160 } },
  { id:'q9c', npc:'elian', t:'空盔甲', type:'elite', st:'c9', n:4,
    say:'騎士的盔甲裡什麼都沒有。他們守著島太久，久到忘了自己已經離開。',
    done:'謝謝你讓他們下班。', reward:{ xp:4200, shards:115 } },
  { id:'q9d', npc:'elian', t:'星骸古龍', type:'boss', st:'c9', n:1,
    say:'賽勒斯死的時候，整片天空幫牠陪葬。牠畫出星座的時候，別站在線上——星星之間的路不是給人走的。',
    done:'牠終於落地了。島也是，慢慢地。', reward:{ xp:5400, crystals:300 } },
  { id:'q9e', npc:'elian', t:'第二次日出', type:'clear', st:'c9', diff:'h', n:1,
    say:'我想再聽一次星星墜落的聲音，這次讓它們掉得更重一點。',
    done:'我聽見了。北邊的王座上有人在叫你，用的是名字。', reward:{ xp:5800, crystals:320 } },

  /* ---------- 第十章 亡者王座：老管家 巴納比 ---------- */
  { id:'q10a', npc:'barnaby', t:'遛狗', type:'kill', k:['bonehound'], st:'c10', n:150,
    say:'歡迎回來，您比預定晚了一百二十年。獵犬們太久沒有人帶出去，情緒不太穩定，還請您陪牠們玩一會兒。',
    done:'牠們睡得很好。您以前也是這樣陪牠們玩的。', reward:{ xp:4600, gold:3200 } },
  { id:'q10b', npc:'barnaby', t:'清理門廳', type:'kill', k:['royalguard','banshee'], st:'c10', n:90,
    say:'衛士舉盾的時候請稍候片刻，這是禮節。至於那位哭泣的女士，請不要離她太近，這是保命。',
    done:'門廳許久沒有這麼整齊了。', reward:{ xp:4600, dust:200 } },
  { id:'q10c', npc:'barnaby', t:'過期的合約', type:'elite', st:'c10', n:5,
    say:'劊子手的合約早就到期了，但沒有人敢通知他。您看起來很會通知別人。',
    done:'我會把他的退休金寄出去。', reward:{ xp:5200, shards:140 } },
  { id:'q10d', npc:'barnaby', t:'面見陛下', type:'boss', st:'c10', n:1,
    say:'陛下說「停步」，您就停；陛下說「奔走」，您就跑。他是國王，也是把您忘掉的那個人。茶我先泡著。',
    done:'陛下休息了。茶還是熱的，請用。', reward:{ xp:7000, crystals:400 } },
  { id:'q10e', npc:'barnaby', t:'新的主人', type:'clear', st:'c10', diff:'h', n:1,
    say:'王座不能一直空著，但也不必急著坐。請您用困難的方式再走一次，讓整座城堡記住您的腳步。',
    done:'記住了。這次不會再忘了，我保證。', reward:{ xp:7600, crystals:440 } }
];

})(window.POF_DATA);
