# 第 1 階段：首領換成 PixelLab 8 方向素材（給電腦上的 Claude Code）

## 規則
- 生成前先報額度；單批超過 30 次先問 Yomi
- 先做**試點**（葛雷文）放進遊戲確認觀感，Yomi 同意後才做其他首領
- 原始輸出存 `J:\claude Code\pixellab\2026-12-xx-boss-<id>\`，並記到 `NOTES.md`
- 視角一律 **Low Top-Down**（跟遊戲 RO 式斜視角一致），custom 生物，透明背景

## 要生成的內容（每隻首領）
| 項目 | 方向 | 說明 | 約略額度 |
|---|---|---|---|
| 本體 | 8 方向靜態 | 128px（試點後決定是否改 64px，見下方「畫素密度」） | ~8 |
| idle 待機 | s、se、e | 3–4 格 | ~3 |
| run 走路 | s、se、e | 4–6 格 | ~3 |
| atk 近戰 | s、se、e | 重擊、衝鋒用（slam / charge） | ~3 |
| cast 施法 | s、se、e | 新星、孢子、召喚用（nova / spores / summon），舉手或蓄力發光 | ~3 |

- 西側（sw、w、nw）由遊戲左右鏡像，不用生成；北向（n、ne）沒有動畫時遊戲用靜態圖＋程式擠壓
- 受擊、死亡由程式做（閃紅、倒地淡出），不用生成
- 每隻約 20 次；5 隻（雙子只做卡札）約 100 次，含重抽預留約 130 次

## 首領清單與提示詞
| id | 名稱 | prompt（英文） |
|---|---|---|
| `warden` | 墓窖看守者 · 葛雷文（試點） | hulking armored skeleton warden, rusted iron plate armor, battle axe and round shield, glowing red eyes, faint green soul flames in ribcage, undead crypt guardian, dark fantasy |
| `inquis` | 緋紅大審判官 · 瓦倫 | crimson inquisitor knight, red and gold plate armor with tabard, huge two-handed greatsword, golden holy glow, zealot crusader, dark fantasy |
| `mushking` | 腐林之主 · 蕈王 | giant rotting mushroom king, bloated purple-green cap like a crown, toxic glowing spores, mossy root legs, fungal swamp monster |
| `wyrm` | 霜脊巨龍 · 寒牙 | frost dragon, icy pale blue scales, crystal ice spikes along spine, frosty breath mist, wings folded, ancient wyrm |
| `demonR` | 炎魔 · 卡札 | horned fire demon, cracked magma skin, burning mane, muscular brute with claws, infernal flames |
| `demonB` | 霜魔 · 維薩 | **不生成**：用卡札轉色（`--hue`），試出藍色好看的角度 |

## 整理成打包格式
```
<暫存資料夾>/<id>/rot/s.png se.png e.png ne.png n.png    ← 有幾張放幾張，至少要 s
<暫存資料夾>/<id>/idle/s/00.png 01.png ...
<暫存資料夾>/<id>/idle/se/... idle/e/...
<暫存資料夾>/<id>/run/<dir>/...  atk/<dir>/...  cast/<dir>/...
```
所有格必須同一畫布大小、腳底對齊（PixelLab 原始輸出即可，不要自己裁）。

## 打包與接進遊戲
```
pip install pillow
python tools/pack_pixellab.py <暫存>/warden warden --height 3.0
python tools/pack_pixellab.py <暫存>/demonR demonB --hue 200 --height 3.0
```
- 輸出到 `assets/pixel/pl/<id>.png + .json`
- 在 `data/rules.js` 的 `D.PIXEL.packs` 加上 id，例如 `packs:['warden']`
- `--height` 是身體在遊戲中的高度（舊首領約 2.9–3.8），看起來太大太小就調這個重打包
- 檔案不存在時遊戲自動沿用舊圖，不會壞
- 改版時 `sw.js` 的 `CACHE` 版本號要 +1

## 畫素密度（試點要看的重點）
小怪是 0x72 的 16px 圖，128px 首領的像素顆粒會比小怪細一倍。試點時用手機實機看：
- 能接受 → 維持 128px（細節多、首領氣勢強）
- 太突兀 → 改生成 64px，密度接近小怪、額度更省；第 3 階段換小怪後再統一
