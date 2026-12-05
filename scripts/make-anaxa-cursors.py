#!/usr/bin/env python3
"""
Tạo /public/cursors/anaxa/*.gif từ bộ GIF gốc (anaxa_ani_to_gif.zip -> GIFs/Windows_*.gif).

Bộ GIF gốc được chuyển từ ANI nên mất kênh alpha: nền quanh nhân vật là màu đen đặc (0,0,0)
và kích thước khung nền đen thay đổi giữa các frame (27x31 <-> 32x32) => hiện ô vuông đen + nhấp nháy.
Script này CHỈ biến vùng đen nối liền với mép ảnh thành trong suốt. Mọi pixel còn lại giữ nguyên
từng giá trị màu; số khung (12), thời gian khung (80ms) và loop vô hạn được giữ nguyên.
Pixel đen nằm kín bên trong nhân vật (con ngươi mắt...) không bị đụng tới.

Dùng:  python3 scripts/make-anaxa-cursors.py <thư_mục_GIFs_gốc> public/cursors/anaxa
"""
import sys, os
from collections import deque
import numpy as np
from PIL import Image

NAMES = {
    'Normal': 'normal', 'Link': 'link', 'Text': 'text', 'Person': 'person', 'Help': 'help',
    'Busy': 'busy', 'Working': 'working', 'Unavailable': 'unavailable', 'Precision': 'precision',
    'Move': 'move', 'Horizontal': 'horizontal', 'Vertical': 'vertical', 'Diagonal1': 'diagonal1',
    'Diagonal2': 'diagonal2', 'Handwriting': 'handwriting', 'Pin': 'pin',
}

def strip_background(a):
    """a: HxWx4 uint8. Trả về bản sao với đen (0,0,0) nối với mép ảnh => alpha 0."""
    H, W = a.shape[:2]
    black = (a[..., :3].astype(int).sum(axis=2) == 0) & (a[..., 3] > 0)
    free = black | (a[..., 3] == 0)
    seen = np.zeros((H, W), bool)
    q = deque()
    for y in range(H):
        for x in range(W):
            if (y in (0, H - 1) or x in (0, W - 1)) and free[y, x]:
                seen[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                ny, nx = y + dy, x + dx
                if 0 <= ny < H and 0 <= nx < W and free[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    q.append((ny, nx))
    out = a.copy()
    out[seen] = (0, 0, 0, 0)
    return out

def convert(src, dst):
    im = Image.open(src)
    duration = im.info.get('duration', 80)
    frames = []
    for i in range(im.n_frames):
        im.seek(i)
        frames.append(strip_background(np.array(im.convert('RGBA'))))
    # Bảng màu chung chính xác (không lượng tử hóa lại): màu gốc + 1 chỉ số trong suốt
    colors = sorted({tuple(p[:3]) for f in frames for p in f.reshape(-1, 4) if p[3] > 0})
    assert len(colors) <= 255, (src, len(colors))
    idx = {c: i for i, c in enumerate(colors)}
    T = len(colors)  # chỉ số trong suốt
    pal = [v for c in colors for v in c] + [0, 0, 0]
    pal += [0] * (768 - len(pal))
    out = []
    for f in frames:
        h, w = f.shape[:2]
        p = np.full((h, w), T, np.uint8)
        for y in range(h):
            for x in range(w):
                if f[y, x, 3] > 0:
                    p[y, x] = idx[tuple(f[y, x, :3])]
        im_p = Image.fromarray(p, 'P')
        im_p.putpalette(pal)
        out.append(im_p)
    out[0].save(dst, save_all=True, append_images=out[1:], duration=duration, loop=0,
                transparency=T, disposal=2, optimize=False)

if __name__ == '__main__':
    src_dir, dst_dir = sys.argv[1], sys.argv[2]
    os.makedirs(dst_dir, exist_ok=True)
    for k, v in NAMES.items():
        convert(os.path.join(src_dir, f'Windows_{k}.gif'), os.path.join(dst_dir, f'{v}.gif'))
        print('ok', v)
