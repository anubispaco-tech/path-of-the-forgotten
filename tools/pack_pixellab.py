"""PixelLab 8 方向素材 → 遊戲用 sprite sheet + json

輸入資料夾（Claude Code 從 PixelLab 匯出後整理成這樣）：
  <in>/rot/<dir>.png                 靜態方向圖，dir = s se e ne n nw w sw（至少要有 s；缺的會用左右鏡像補）
  <in>/<anim>/<dir>/<任意檔名>.png    動畫格（依檔名排序），anim = idle run atk cast（可缺）
  所有圖必須同樣畫布大小（例如 128×128），角色腳底對齊
輸出：<out>/<id>.png、<out>/<id>.json

用法：
  python tools/pack_pixellab.py <in> <id> [--height 3.0] [--hue 0] [--out assets/pixel/pl]
  --height：身體在遊戲裡的高度（世界單位，舊首領約 2.9–3.8）
  --hue：色相旋轉角度（雙子魔王：卡札 → 維薩 用 --hue 200 之類）
"""
import argparse, colorsys, json, os, sys
from PIL import Image

D8 = ['s', 'se', 'e', 'ne', 'n', 'nw', 'w', 'sw']
ANIMS = ['idle', 'run', 'atk', 'cast']

def hue_shift(im, deg):
    if not deg: return im
    px = im.load(); w, h = im.size; k = deg / 360.0
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0: continue
            hh, ll, ss = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
            r2, g2, b2 = colorsys.hls_to_rgb((hh + k) % 1, ll, ss)
            px[x, y] = (round(r2 * 255), round(g2 * 255), round(b2 * 255), a)
    return im

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('id')
    ap.add_argument('--height', type=float, default=3.0); ap.add_argument('--hue', type=float, default=0)
    ap.add_argument('--out', default='assets/pixel/pl'); a = ap.parse_args()
    strips = []  # (kind, name, dir, [Image])
    for d in D8:
        f = os.path.join(a.src, 'rot', d + '.png')
        if os.path.exists(f): strips.append(('rot', None, d, [Image.open(f).convert('RGBA')]))
    if not any(s[2] == 's' for s in strips): sys.exit('缺 rot/s.png')
    for an in ANIMS:
        for d in D8:
            fd = os.path.join(a.src, an, d)
            if not os.path.isdir(fd): continue
            fs = sorted(x for x in os.listdir(fd) if x.lower().endswith('.png'))
            if fs: strips.append(('anim', an, d, [Image.open(os.path.join(fd, x)).convert('RGBA') for x in fs]))
    W, H = strips[0][3][0].size
    for s in strips:
        for im in s[3]:
            if im.size != (W, H): sys.exit(f'畫布大小不一致：{s[1] or "rot"}/{s[2]} {im.size} ≠ {(W, H)}')
    # 所有格共用同一個裁切框；左右對稱裁，鏡像時才不會偏移
    L, T, R, B = W, H, 0, 0
    for s in strips:
        for im in s[3]:
            bb = im.getbbox()
            if bb: L, T, R, B = min(L, bb[0]), min(T, bb[1]), max(R, bb[2]), max(B, bb[3])
    m = min(L, W - R); L, R = m, W - m
    cw, ch = R - L, B - T
    s_bb = next(s for s in strips if s[0] == 'rot' and s[2] == 's')[3][0].getbbox()
    body = s_bb[3] - s_bb[1]
    cols = max(len(s[3]) for s in strips)
    sheet = Image.new('RGBA', (cols * cw, len(strips) * ch), (0, 0, 0, 0))
    meta = {'id': a.id, 'sheet': a.id + '.png', 'w': cw, 'h': ch, 'body': body,
            'px': round(a.height / body, 5), 'scale': 1, 'rot': {}, 'anim': {}}
    for row, (kind, an, d, ims) in enumerate(strips):
        for i, im in enumerate(ims): sheet.paste(im.crop((L, T, R, B)), (i * cw, row * ch))
        if kind == 'rot': meta['rot'][d] = [0, row * ch]
        else: meta['anim'].setdefault(an, {})[d] = [0, row * ch, len(ims)]
    hue_shift(sheet, a.hue)
    os.makedirs(a.out, exist_ok=True)
    sheet.save(os.path.join(a.out, a.id + '.png'), optimize=True)
    with open(os.path.join(a.out, a.id + '.json'), 'w', encoding='utf-8') as f: json.dump(meta, f, ensure_ascii=False)
    print(f'{a.id}: {len(strips)} 列, 格 {cw}×{ch}, sheet {sheet.size}, body {body}px, px {meta["px"]}')
    print('  rot:', ' '.join(meta['rot']), '| anim:', ', '.join(f'{k}[{"/".join(v)}]' for k, v in meta['anim'].items()))
    print(f'  記得把 \'{a.id}\' 加進 data/rules.js 的 D.PIXEL.packs')

if __name__ == '__main__': main()
