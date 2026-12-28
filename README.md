# 被遺忘者之路 Path of the Forgotten

不死族骷髏法師的副本闖關遊戲。弓箭傳說式玩法（移動閃躲、停下自動施法、打怪升級三選一），RO 式斜 45° 視角，手機直式優先。

## 怎麼玩

| 操作 | 手機 | 電腦 |
|---|---|---|
| 移動 | 按住畫面任意處拖曳 | WASD 或方向鍵 |
| 攻擊 | 停下自動對最近的敵人施法（移動中六成攻速） | 同左 |
| 主動技 | 右下角按鈕 | 空白鍵或 E（第二格按 Q） |
| 暫停 | 右上角按鈕 | Esc 或 P |

**一局的流程**：每章 30 間短房間。打怪掉落綠色魂火（局內經驗），經驗滿就升級、三選一技能。
第 5、15、25 間是事件房（營火、商人、詛咒祭壇、魂火泉、寶箱、儀式挑戰），第 10、20 間是菁英，第 30 間是首領。
倒下時本局技能清空，撿到的金幣、骨片、寶箱裝備照拿，帳號經驗依通過房間數折算。
中途關掉瀏覽器也沒關係，下次在「出征」頁可以從同一間房繼續。

**局外成長**：帳號等級（天賦點、里程碑）、5 格裝備（強化、3 合 1 合成、符文孔）、符文套裝、召喚（骨匣、魂匣、符文箱，有保底）、每日任務、成就、素材關掃蕩、營地挖掘。

## 本機執行

模型用 `fetch` 載入，**不能直接雙擊 `index.html`**。用 VS Code 的 Live Server：在 `index.html` 上按右鍵 → Open with Live Server。

## 檔案結構

| 路徑 | 內容 |
|---|---|
| `index.html` | 頁面骨架與所有介面 |
| `css/style.css` | 介面樣式 |
| `data/rules.js` | 規則數值（房間數、事件房位置、局內升級曲線）、場景主題、主角外觀、像素角色 |
| `data/enemies.js` | 怪物、首領、菁英、詞綴 |
| `data/stages.js` | 主線章節、素材關、難度、房間事件、詛咒、商人價格 |
| `data/skills.js` | 局內技能（6 流派、48 種，含傳說與進化）、主動技 |
| `data/gear.js` | 裝備欄位、稀有度、裝備種類、特效、符文、抽卡箱機率 |
| `data/meta.js` | 貨幣、帳號經驗、天賦、里程碑、每日任務、成就 |
| `js/engine.js` | 渲染、模型載入與動畫對應、特效、鏡頭 |
| `js/world.js` | 地城房間、野外房間、事件房物件、營地 |
| `js/combat.js` | 怪物 AI、詞綴、攻擊、技能效果、僕從、主動技 |
| `js/run.js` | 副本流程：房間、波次、局內經驗、三選一、事件、結算、續玩 |
| `js/meta.js` | 存檔（含舊存檔轉換）、數值、裝備、合成、符文、抽卡、任務、營地介面 |
| `js/main.js` | 輸入、主迴圈、啟動、測試指令 |
| `lib/` | Three.js r128 與載入器（內附，不依賴 CDN） |
| `assets/` | 角色與武器模型；`monsters/` 怪物、`dungeon/` 地城、`halloween/` 墓園道具、`nature/` 岩石草木、`pixel/` 像素彩蛋圖集 |
| `sw.js`、`manifest.webmanifest`、`icons/` | 加到主畫面、離線快取 |

## 常改的地方

| 想做的事 | 改哪裡 |
|---|---|
| 一章幾間房、事件房與菁英房在第幾間 | `data/rules.js` 的 `RULES.rooms`、`eventRooms`、`eliteRooms` |
| 局內升級快慢 | `data/rules.js` 的 `RULES.runXp`（升級所需經驗）；怪物掉多少經驗看 `data/enemies.js` 的 `xp` |
| 房間怪物多寡、後段變強多少 | `data/rules.js` 的 `roomBudget`、`roomHp`、`roomDmg`；每隻怪的點數是 `cost` |
| 新增章節 | `data/stages.js` 的 `STAGES` 照格式加一筆：`pool` 怪物池、`elite` 菁英、`boss` 首領、`first` 首通解鎖 |
| 新增怪物 | `data/enemies.js`，`model` 填 `assets/` 底下的路徑。非 KayKit 的模型會自動把動作對應到它自己的動畫 |
| 新增技能 | `data/skills.js` 的 `PERKS` 加一筆，再到 `js/combat.js` 搜尋 `perk('` 看效果怎麼接 |
| 新增進化 | `PERKS` 加一筆 `evo:true` 並寫 `need`（例：`[['frost',1],['fire',1]]`） |
| 難度倍率 | `data/stages.js` 的 `DIFFS` |
| 抽卡機率、保底 | `data/gear.js` 的 `BOXES` |
| 每日任務、成就 | `data/meta.js` 的 `DAILY`、`ACHIEVEMENTS` |
| 換場景素材 | `data/rules.js` 每個主題的 `kit`；`kind:'outdoor'` 是野外房間 |
| 移動中能不能攻擊 | `data/rules.js` 的 `RULES.moveAttack`：0 = 只能站著攻擊，1 = 移動也全速 |
| 調鏡頭角度 | `js/engine.js` 搜尋 `const CAM=`：`pitch` 是俯角（弧度），`fov` 是視野角 |
| 主角初始數值 | `js/meta.js` 的 `baseStats()` |

## 改版注意

- 改了 `js/`、`data/`、`css/` 或 `index.html` 後，把 `sw.js` 的 `CACHE` 版本號加一版，玩家才會拿到新檔案。
- 存檔鍵是 `pof_save_v2`；第一次開新版時會自動把 v0.4 的 `pof_save_v1` 轉過來（舊裝備換成新稀有度，另送 150 魂晶）。

## 主控台測試指令

在瀏覽器按 F12 → Console：

| 指令 | 作用 |
|---|---|
| `__pof.god()` | 本局幾乎不受傷 |
| `__pof.killAll()` | 擊殺場上所有敵人 |
| `__pof.jump(29)` | 直接跳到第 29 間 |
| `__pof.give('steam')` | 直接獲得某個技能 |
| `__pof.xp(50)` | 獲得局內經驗 |
| `__pof.SAVE` | 查看存檔 |
| `localStorage.removeItem('pof_save_v2')` 後重新整理 | 清除存檔重新開始 |

## 素材授權（皆可商用；Luiz Melo 素材不可單獨轉售）

| 素材 | 來源 |
|---|---|
| 骷髏角色、冒險者、武器 | Kay Lousberg · KayKit Character Pack: Skeletons、Adventurers |
| 地城 | Kay Lousberg · KayKit Dungeon Remastered |
| 墓園道具、枯樹、石拱門 | Kay Lousberg · KayKit Halloween Bits |
| 怪物（惡魔、蕈王、恐龍、幽魂等） | Quaternius · Ultimate Monsters |
| 岩石、蘑菇、草叢 | Quaternius · Stylized Nature MegaKit |
| 像素角色（預設） | 0x72 · 16x16 DungeonTileset II（CC0）、Luiz Melo · Monsters Creatures Fantasy |

## 遊玩數據（v0.5.5）

- 前端：`js/telemetry.js`，送到 GAS 試算表（後端程式在 `gas/Code.gs`）
- 第一次開新版會送一筆 `snapshot`，把既有存檔當起點
- 事件：`open` `run_start` `run_resume` `room` `pick` `reroll` `event` `death` `run_end` `save_quit` `bg` `gacha` `merge` `sweep`
- 開發者標記：標題畫面連點「被遺忘者之路」5 下切換（或網址加 `?dev=1`）；自訂名稱：`?name=名字`。兩者都存在該份存檔裡

## 全螢幕與怪物倍率（v0.5.8）

- 直式手機：房間深度從 21 自動加深（每次 +3，最多 33），直到填滿畫面；整間房仍一次看完。橫式維持 21
- 怪物數量：`(1 + 0.15 × 章節序) × (房間深度/21)^0.6`；一般怪個體血量除以倍率的平方根（首領、菁英不受影響）
- 參數在 `data/rules.js` 的 `roomDepth`、`crowd`

## 一鍵強化與巔峰（v0.5.9）

- 裝備頁「一鍵強化」：每次挑強化等級最低（同級挑最便宜）的已裝備裝備 +1，直到金幣／骨片不夠或達上限；先顯示預覽再確認
- 巔峰：天賦總上限 64 點，帳號 Lv 65 起每升一級得 1 巔峰點（攻擊 +1%、生命 +1%、爆擊傷害 +2%、金幣與骨片 +2%，無上限）；重置天賦時一起重置

## 打擊感（v0.6.0，js/juice.js）

- 音效：WebAudio 即時合成（命中、爆擊、碎骨擊殺、菁英/首領倒下、爆炸、金幣、經驗、升級、受傷、選技能、連殺），暫停選單可開關
- 擊殺：屍體沿受擊方向飛出、碎骨物理彈跳後淡出；溢出傷害超過最大生命 60% 顯示「粉碎」並加倍碎骨；Android 震動
- 連殺：4 秒內連續擊殺累計，×10／25／50／100 觸發「屠戮／血洗／亡者狂潮／天災降臨」並噴金幣；run_end 記錄最高連殺
- 參數：`data/rules.js` 的 `juice`

## 世界地圖與區域任務（v0.7.0）

- 出征頁改成「亡者之境」大陸地圖（`js/quest.js` 的 `renderWorld`），點地點開啟副本卡片與區域 NPC
- 5 位 NPC、25 個任務（`data/quests.js`）：擊殺、菁英、首領、通關（可指定難度）、連殺、事件房、無傷清房
- 任務自動追蹤，完成時跳橫幅；回地圖找 NPC 領獎（帳號經驗、金幣、骨片、粉塵、魂晶）
- 地圖標記：`!` 新任務、`?` 可領獎；任務頁上方也列出進行中的區域任務
- 存檔：`SAVE.qst = { done, prog, seen }`

## 像素角色正式化（v0.8.0）
- 像素成為預設風格，舊存檔第一次開啟時自動切換一次（`SAVE.pix8`），之後在出征頁可切回 3D 模型
- `D.PIXEL.chars`（data/rules.js）每隻怪都有專屬像素圖，沒有共用替身；`tint` 用來替同一張圖染色
- 第二張圖 `assets/pixel/monsters_lm.png`（`sh:'lm'`）：葛雷文（骷髏劍盾）、蕈王（蘑菇）有攻擊、受擊、死亡動作；寒牙、維薩是 0x72 大惡魔逐像素改色
- 重新產生 monsters_lm.png：素材原檔 + `pack.py` / `recolor.py`（不在 repo，需要時再請 Claude 產生）
- 主角像素造型 `D.PIXEL.heroes`（10 種），在「外觀」頁選，存在 `SAVE.pixHero`

## 無盡骨塔（v0.9.0，js/tower.js）
- 地圖左下「無盡骨塔」，通關第一章解鎖；參數在 `data/rules.js` 的 `RULES.tower`
- 每段 10 層：第 5 層事件、第 8 層菁英、第 10 層守塔首領；主題依序輪替五章，每繞一輪怪物生命 +35%、傷害 +25%（第 3 輪起有神話裝備）
- 怪物等級 = 3 + 3.2 × 段數；房間怪物點數另外依段數加深
- 打倒首領 → 段落獎勵存入 `RUN.tw.bank`（倒下也保留），選「繼續攀登」（保留技能、回 25% 生命）或「帶著收穫離開」
- 首次通過每段：魂晶 30 + 10 × 段數、經驗 ×1.5、多一件稀有以上裝備
- 出發點：已通過的段，或依主線進度（通關第 N 章可從第 10(N-1)+1 層出發）
- 存檔：`SAVE.tower = { best, top }`、`SAVE.clear['tw段數']`；遙測事件 `tower`

## 第二塊大陸（v1.1.0 起）
- 程式 `js/chapter2.js`：首領階段機制（`phases` 鎖血、`PH_ACT` 演出）、毒息、毒池、第二張地圖
- 章節加 `cont:2`（骨塔不輪替）；地圖資料 `D.WORLD2`

## v1.6.0
- `js/affix.js` 怪物詞條（`D.AFFIX_SKILL`、勇者小怪 `RULES.champ`、頭上標籤、圖鑑）
- `js/skills2.js` 新主動技與解鎖條件（`D.ACTIVES[].need`）
- `js/forge.js` 強化與符文繼承 `equipIt`、合成規則 `mergeKey`、清理背包、符文整頁

## v1.5.0
- `js/gearlook.js` 換裝紙娃娃（對位在 `tools/doll.py`）、裝備圖示 `g_<欄位><編號>`、戰力比較 `gearScore`／`gearDelta`

## v1.4.0
- `js/chapter8.js` 第八章「沉沙神殿」：流沙 `sandPit`、木乃伊復生 `revive`、首領安卡圖 `PH_ACT.storm`、主動技「流沙漩渦」

## v1.3.0
- `js/nightmare.js` 夢魘難度（`RULES.nightmare`、`SAVE.nm`）、骨塔起步技能（`RULES.tower.head`）、幀率遙測
- `tools/sim/` 自動玩家平衡測試：`python3 tools/sim/sim.py jobs.json out.json`，再用 `rep.py` 看結果
- `sw.js` 圖檔另存 `ART` 快取；圖檔內容有換才把數字 +1

## v1.2.0
- `js/talent.js` 天賦樹與本命天賦（`D.KEYSTONES`、`SAVE.key`）
- `js/bosses.js` 各首領轉階段演出（`PH_ACT.*`）、投彈怪 `lob`、礦車

## 手繪風格（v1.0.0 起預設）
- 程式 `js/paint.js`、設定 `data/paint.js`、介面 `css/paint.css`、圖檔 `assets/paint/`
- 圖檔由 `python tools/build_paint.py <原圖資料夾> .` 切出，尺寸表 `data/paint_meta.js` 自動產生
- 出征頁或暫停選單的「美術風格」可切回 3D／像素
