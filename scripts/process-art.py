"""第三轮写实素材处理：绿幕 NPC 抠图切分、室内/立面压缩进 dist/assets。
原稿在 art-source/，运行版输出 dist/assets/。"""
from pathlib import Path
from PIL import Image, ImageFilter
import numpy as np

base = Path(__file__).resolve().parents[1]
src = base / "art-source"
out = base / "art-source" / "processed"


def is_green(r, g, b):
    return g > 90 and g > r * 1.35 and g > b * 1.35


def grade(im, sat=0.55, bright=0.78, contrast=0.93):
    """夜晚环境光调色：降饱和、压亮度、阴影偏蓝灰、高光略暖（DeepSeek 片段审查补全）。"""
    src = im if im.mode == "RGBA" else im.convert("RGBA")
    arr = np.asarray(src, dtype=np.uint8)
    alpha = arr[..., 3:4].copy()
    rgb = arr[..., :3].astype(np.float32) / 255.0
    luma = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    rgb = luma[..., None] + (rgb - luma[..., None]) * sat
    rgb = 0.5 + (rgb - 0.5) * contrast
    rgb *= bright
    lum = np.clip(rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32), 0, 1)
    shadow = (1 - lum)[..., None] ** 2
    high = (lum ** 2)[..., None]
    rgb *= np.array([0.90, 0.96, 1.10], dtype=np.float32)  # 蓝灰环境光
    rgb += shadow * np.array([-0.012, 0.0, 0.028], dtype=np.float32)
    rgb += high * np.array([0.030, 0.012, -0.010], dtype=np.float32)  # 灯笼暖高光
    out = np.concatenate([np.clip(rgb, 0, 1) * 255, alpha], axis=2).astype("uint8")
    return Image.fromarray(out, "RGBA")


def key_sheet(name, prefix):
    im = Image.open(src / name).convert("RGB")
    w, h = im.size
    px = im.load()
    # 按列统计非绿像素，找人物横向区间
    cols = []
    for x in range(w):
        n = sum(1 for y in range(0, h, 4) if not is_green(*px[x, y]))
        cols.append(n)
    # 人物挨得近、列区间连成一片：在三分点附近找非绿像素最少的列作切分线
    cuts = []
    for third in (w // 3, 2 * w // 3):
        lo, hi = third - 130, third + 130
        cuts.append(min(range(lo, hi), key=lambda x: cols[x]))
    spans = [(0, cuts[0]), (cuts[0], cuts[1]), (cuts[1], w)]
    print(name, "cuts", cuts, [cols[c] for c in cuts])
    for i, (a, b) in enumerate(spans):
        pad = 6
        crop = im.crop((max(0, a - pad), 0, min(w, b + pad), h)).convert("RGBA")
        cp = crop.load()
        cw, ch = crop.size
        for y in range(ch):
            for x in range(cw):
                r, g, bl, _ = cp[x, y]
                # 绿幕距离 -> alpha 羽化
                d = g - max(r, bl)
                if g > 70 and d > 12:
                    alpha = max(0, min(255, int(255 * (1 - (d - 12) / 90))))
                else:
                    alpha = 255
                if alpha < 255:  # 去绿边
                    g = min(g, max(r, bl) + 8)
                cp[x, y] = (r, g, bl, alpha)
        # 只保留最大连通域，去掉切分线另一侧邻居的残片
        import numpy as np
        from collections import deque

        a = np.array(crop.split()[3])
        mask = a > 40
        seen = np.zeros_like(mask)
        best = []
        ys, xs = np.nonzero(mask)
        pts = set(zip(ys.tolist(), xs.tolist()))
        while pts:
            seed = pts.pop()
            comp, q = [seed], deque([seed])
            seen[seed] = True
            while q:
                y, x = q.popleft()
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    p = (y + dy, x + dx)
                    if p in pts:
                        pts.discard(p)
                        comp.append(p)
                        q.append(p)
            if len(comp) > len(best):
                best = comp
        keep = np.zeros_like(mask)
        for y, x in best:
            keep[y, x] = True
        # 主体外扩 2px 保留羽化边缘
        grown = keep.copy()
        for _ in range(2):
            grown[1:] |= keep[:-1]
            grown[:-1] |= keep[1:]
            grown[:, 1:] |= keep[:, :-1]
            grown[:, :-1] |= keep[:, 1:]
            keep = grown.copy()
        a = np.where(grown, a, 0).astype("uint8")
        alpha = Image.fromarray(a).filter(ImageFilter.GaussianBlur(0.7))
        crop.putalpha(alpha)
        bbox = alpha.getbbox()
        crop = crop.crop(bbox)
        crop = grade(crop)
        crop = crop.resize(
            (round(crop.width * 640 / crop.height), 640), Image.LANCZOS
        )
        dst = out / f"{prefix}{i}.webp"
        crop.save(dst, quality=82, method=6)
        print(dst.name, crop.size, dst.stat().st_size)


def compress(name, dst_name, width, quality, sat=None, bright=1.0):
    im = Image.open(src / name).convert("RGB")
    if sat is not None:
        im = grade(im, sat=sat, bright=bright).convert("RGB")
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    dst = out / dst_name
    im.save(dst, quality=quality, method=6)
    print(dst.name, im.size, dst.stat().st_size)


if __name__ == "__main__":
    # sheet A: 刘奶奶(扫帚) / 老周(藏青棉袄) / 小虎(红袄黄帽)
    key_sheet("npc-sheet-a.webp", "npc-a")
    # sheet B: 二婶(紫花袄) / 孙爷爷(绿棉袍眼镜) / 李叔(提灯笼)
    key_sheet("npc-sheet-b.webp", "npc-b")
    for n in ["wang", "er", "li", "sun", "zhou", "zhao", "liu", "family0", "family1"]:
        compress(f"interior-{n}.webp", f"in-{n}.webp", 624, 72)
    compress("facade.webp", "facade.webp", 1400, 76, sat=0.82, bright=0.92)
    # 第四轮景物贴图：雪地路面 / 冰河 / 冬树（绿幕抠图后同样夜晚调色）
    compress("ground-snow.webp", "ground.webp", 768, 68)
    # 第五轮：河边远景 + 写实手部（绿幕左右两半切分，夜晚调色）
    # 第六/七轮：远景四边羽化——顶部大范围融进夜空、底部融进地面、左右融角
    def backdrop(src_name, dst_name):
        im = Image.open(src / src_name).convert("RGB")
        im = grade(im, sat=0.8, bright=0.9).convert("RGBA")
        im = im.resize((1400, round(im.height * 1400 / im.width)), Image.LANCZOS)
        w, h = im.size
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        def ramp(t):
            t = np.clip(t, 0, 1)
            return t * t * (3 - 2 * t)
        # 顶部 38% 羽化：地平线以上大半融进代码夜空，无横线断层
        alpha = (ramp(yy / (h * 0.38)) * ramp((h - yy) / (h * 0.18))
                 * ramp(xx / (w * 0.09)) * ramp((w - xx) / (w * 0.09)))
        arr = np.asarray(im).copy()
        arr[..., 3] = (alpha * 255).astype("uint8")
        dst = out / dst_name
        Image.fromarray(arr, "RGBA").save(dst, quality=70, method=6)
        print(dst.name, im.size, dst.stat().st_size)
    backdrop("river-backdrop.webp", "river-far.webp")
    # 第七轮：背景墙环绕一周，南/东/西三面远景
    backdrop("backdrop-south.webp", "far-south.webp")
    backdrop("backdrop-east.webp", "far-east.webp")
    backdrop("backdrop-west.webp", "far-west.webp")
    im = Image.open(src / "hands-sheet.webp").convert("RGB")
    w, h = im.size
    for name, box in [("hand-left", (0, 0, w // 2, h)), ("hand-right", (w // 2, 0, w, h))]:
        crop = im.crop(box).convert("RGBA")
        cp = crop.load(); cw, ch = crop.size
        for y in range(ch):
            for x in range(cw):
                r, g, bl, _ = cp[x, y]
                d = g - max(r, bl)
                alpha = max(0, min(255, int(255 * (1 - (d - 12) / 90)))) if g > 70 and d > 12 else 255
                if alpha < 255:
                    g = min(g, max(r, bl) + 8)
                cp[x, y] = (r, g, bl, alpha)
        crop.putalpha(crop.split()[3].filter(ImageFilter.GaussianBlur(0.7)))
        crop = crop.crop(crop.split()[3].getbbox())
        crop = grade(crop, sat=0.72, bright=0.9, contrast=0.96)
        crop = crop.resize((round(crop.width * 640 / crop.height), 640), Image.LANCZOS)
        dst = out / f"{name}.webp"; crop.save(dst, quality=84, method=6)
        print(dst.name, crop.size, dst.stat().st_size)
    compress("river-ice.webp", "river.webp", 768, 68)
    key_sheet("trees-sheet.webp", "tree-")
    # 第六轮：场景道具绿幕组图抠图（雪人/柴垛/水缸/长椅/自行车/梅树/芦苇/
    # 雪橇/橘子筐/晾衣绳/灯笼/年货摊/栅栏/路牌），夜晚调色统一
    def key_prop(sheet, box, name, sat=0.62, bright=0.82, height=512):
        im = Image.open(src / sheet).convert("RGB")
        w, h = im.size
        crop = im.crop((int(box[0] * w), int(box[1] * h),
                        int(box[2] * w), int(box[3] * h))).convert("RGBA")
        arr = np.asarray(crop).astype(np.int16)
        r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
        d = g - np.maximum(r, b)
        alpha = np.where((g > 70) & (d > 12),
                         np.clip(255 * (1 - (d - 12) / 90), 0, 255), 255)
        out_arr = np.asarray(crop).copy()
        out_arr[..., 1] = np.where(alpha < 255,
                                   np.minimum(g, np.maximum(r, b) + 8), g)
        out_arr[..., 3] = alpha.astype("uint8")
        crop = Image.fromarray(out_arr, "RGBA")
        crop.putalpha(crop.split()[3].filter(ImageFilter.GaussianBlur(0.7)))
        crop = crop.crop(crop.split()[3].getbbox())
        crop = grade(crop, sat=sat, bright=bright)
        crop = crop.resize(
            (round(crop.width * height / crop.height), height), Image.LANCZOS)
        dst = out / f"{name}.webp"
        crop.save(dst, quality=80, method=6)
        print(dst.name, crop.size, dst.stat().st_size)

    for box, name in [
        ((0, 0, 0.19, 1), "prop-snowman"), ((0.19, 0, 0.40, 1), "prop-wood"),
        ((0.40, 0, 0.585, 1), "prop-jar"), ((0.585, 0, 0.845, 1), "prop-bench"),
        ((0.845, 0, 1, 1), "prop-bike"),
    ]:
        key_prop("props-sheet-a.webp", box, name)
    for box, name in [
        ((0, 0, 0.245, 1), "prop-plum"), ((0.245, 0, 0.42, 1), "prop-reeds"),
        ((0.42, 0, 0.595, 1), "prop-sled"), ((0.595, 0, 0.78, 1), "prop-oranges"),
        ((0.78, 0, 1, 1), "prop-clothes"),
    ]:
        key_prop("props-sheet-b.webp", box, name)
    key_prop("props-sheet-c.webp", (0, 0, 0.36, 0.55), "prop-lantern",
             sat=0.85, bright=0.98)
    key_prop("props-sheet-c.webp", (0.36, 0, 1, 0.52), "prop-stall", height=560)
    key_prop("props-sheet-c.webp", (0, 0.52, 0.52, 1), "prop-fence")
    key_prop("props-sheet-c.webp", (0.52, 0.52, 1, 1), "prop-sign")

    # 第八轮：12 种鞭炮同源商品图（小卖铺=背包=手持=地上=投掷同一张抠图）
    # + 空右手（旧右手图烘焙了炮筒，换什么都像没换，必须去掉）
    def key_item(sheet, idx, name, height=384):
        im = Image.open(src / sheet).convert("RGB")
        w, h = im.size
        crop = im.crop((idx * w // 4, 0, (idx + 1) * w // 4, h)).convert("RGBA")
        arr = np.asarray(crop).astype(np.int16)
        r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
        d = g - np.maximum(r, b)
        alpha = np.where((g > 70) & (d > 12),
                         np.clip(255 * (1 - (d - 12) / 90), 0, 255), 255)
        out_arr = np.asarray(crop).copy()
        out_arr[..., 1] = np.where(alpha < 255,
                                   np.minimum(g, np.maximum(r, b) + 8), g)
        out_arr[..., 3] = alpha.astype("uint8")
        crop = Image.fromarray(out_arr, "RGBA")
        crop.putalpha(crop.split()[3].filter(ImageFilter.GaussianBlur(0.7)))
        crop = crop.crop(crop.split()[3].getbbox())
        crop = grade(crop, sat=0.88, bright=0.96, contrast=0.97)
        crop = crop.resize(
            (round(crop.width * height / crop.height), height), Image.LANCZOS)
        dst = out / f"{name}.webp"
        crop.save(dst, quality=82, method=6)
        print(dst.name, crop.size, dst.stat().st_size)

    for si, sheet in enumerate(
            ["items-sheet-a.webp", "items-sheet-b.webp", "items-sheet-c.webp"]):
        for j in range(4):
            key_item(sheet, j, f"item-{si * 4 + j}")
    # 空右手替换 hand-right
    im = Image.open(src / "hand-empty.webp").convert("RGBA")
    arr = np.asarray(im).astype(np.int16)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    d = g - np.maximum(r, b)
    alpha = np.where((g > 70) & (d > 12),
                     np.clip(255 * (1 - (d - 12) / 90), 0, 255), 255)
    out_arr = np.asarray(im).copy()
    out_arr[..., 1] = np.where(alpha < 255, np.minimum(g, np.maximum(r, b) + 8), g)
    out_arr[..., 3] = alpha.astype("uint8")
    crop = Image.fromarray(out_arr, "RGBA")
    crop.putalpha(crop.split()[3].filter(ImageFilter.GaussianBlur(0.7)))
    crop = crop.crop(crop.split()[3].getbbox())
    crop = grade(crop, sat=0.72, bright=0.9, contrast=0.96)
    crop = crop.resize((round(crop.width * 640 / crop.height), 640), Image.LANCZOS)
    dst = out / "hand-right.webp"
    crop.save(dst, quality=84, method=6)
    print(dst.name, crop.size, dst.stat().st_size)
