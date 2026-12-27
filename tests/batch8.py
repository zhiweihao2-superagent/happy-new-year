"""Batch-8: held firework actually swaps (empty fist, same product art in
shop/backpack/hand/ground), NPC & prop volume (cross planes), slope terrain
with texture and sloped sides. Run against local Pages build."""
import sys, shutil, glob, os, json
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:3335/'
shots = sys.argv[2] if len(sys.argv) > 2 else '/tmp'
NAMES = ["摔炮", "仙女棒", "小蜜蜂", "地老鼠", "窜天猴", "二踢脚",
         "一千响", "烟花喷泉", "孔雀开屏", "加特林烟花", "组合礼花", "鸿运满天"]

with sync_playwright() as p:
    b = p.chromium.launch(
        executable_path=shutil.which('chromium') or sorted(glob.glob(
            os.path.expanduser('~/.cache/ms-playwright/chromium-*/chrome-linux64/chrome')))[-1],
        args=['--enable-unsafe-swiftshader'])
    page = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(30000)
    page.goto(url)
    seed = {"money": 500, "day": 1, "bag": [3] * 12,
            "visits": [0, 0], "left": 0, "rounds": 0, "wood": False,
            "spent": 0, "earned": 0, "fine": 0, "fired": 0, "sel": 1,
            "sound": False, "stamps": [False] * 14,
            "commentUnlocked": [True] * 12, "followUnlocked": False,
            "favor": {}, "visitCount": {}, "chatCount": {}, "kicked": {}}
    page.evaluate('s=>previewStore.write(JSON.stringify(s))', seed)
    page.reload()

    def shot(name, wait=600):
        page.wait_for_timeout(wait)
        page.screenshot(path=shots + '/batch8-' + name + '.png', timeout=60000)

    def save():
        return json.loads(page.evaluate('previewStore.read()'))

    def pick(i):
        page.tap('#bagBtn'); page.wait_for_timeout(500)
        page.locator('[data-cmd="pick:%d"]:visible' % i).last.tap()
        page.wait_for_timeout(900)

    page.evaluate("document.getElementById('begin').click()")
    page.wait_for_function("()=>!document.getElementById('hud').hidden",
                           timeout=60000)
    page.wait_for_timeout(2000)

    # 小卖铺商品图（与手持/地上同源）
    page.tap('#buyBtn'); page.wait_for_timeout(700)
    shot('shop-grid')
    page.evaluate("document.querySelector('[data-cmd=close]').click()")
    page.wait_for_timeout(600)

    # 逐种切换：手上立即换成该种（sel + 背包按钮 + 提示一致）
    for i in range(12):
        if i == 11:
            continue  # 鸿运满天打开写祝福面板，单独处理
        pick(i)
        assert save()['sel'] == i, (i, save()['sel'])
        bag = page.locator('#bagBtn').inner_text()
        assert NAMES[i] in bag, (i, bag)
        shot('hand-%02d' % i, 350)
    pick(11)
    assert save()['sel'] == 11
    shot('hand-11-write', 500)
    page.evaluate("document.querySelector('[data-cmd=close]').click()")
    page.wait_for_timeout(600)

    # 地上同款：组合礼花 + 一千响放地上
    pick(10)
    page.tap('#action')
    page.wait_for_function(
        "()=>document.getElementById('action').textContent.includes('划火柴')",
        timeout=60000)
    shot('ground-10', 800)
    page.tap('#action')  # 划火柴燃放，等结束
    page.wait_for_timeout(30000)

    # 蓄力：放慢（满蓄力 2.8s）+ 蓄力中拖动转视角，落点跟随
    pick(2)
    page.wait_for_function(
        "()=>document.getElementById('tip').textContent.includes('按住屏幕')",
        timeout=60000)
    page.mouse.move(195, 400); page.mouse.down()
    page.wait_for_function(
        "()=>{const c=document.getElementById('charge').dataset.charge;"
        "return c && JSON.parse(c).p>0.04}", timeout=60000)
    c1 = json.loads(page.evaluate(
        "document.getElementById('charge').dataset.charge"))
    land1 = page.evaluate("document.getElementById('charge').dataset.land")
    page.mouse.move(330, 400, steps=6); page.wait_for_timeout(1200)
    c2 = json.loads(page.evaluate(
        "document.getElementById('charge').dataset.charge"))
    land2 = page.evaluate("document.getElementById('charge').dataset.land")
    print('charge', c1, land1, '->', c2, land2)
    assert abs(c2['yaw'] - c1['yaw']) > 0.25, (c1, c2)  # 视角转了
    assert land1 and land2 and land1 != land2, (land1, land2)  # 落点跟随
    if 0.05 < c2['p'] < 0.95:  # 满蓄力时长 = held/p ≈ 2.8s（旧 1.1s）
        assert c2['held'] / c2['p'] > 2.2, c2
    shot('charge-aim', 300)
    page.mouse.up(); page.wait_for_selector('#talk:visible', timeout=90000); page.wait_for_timeout(1000)

    # NPC / 道具绕看（村街：扫雪刘奶奶 + 柴垛水缸）
    page.evaluate("document.getElementById('talk').click()")
    page.wait_for_timeout(600)
    page.evaluate("document.querySelector('[data-cmd=street]').click()")
    page.wait_for_timeout(1600)
    shot('npc-front')
    page.keyboard.down('ArrowRight'); page.wait_for_timeout(700)
    page.keyboard.up('ArrowRight'); page.wait_for_timeout(500)
    shot('npc-side')
    page.keyboard.down('w'); page.wait_for_timeout(5000)
    page.keyboard.up('w'); page.wait_for_timeout(500)
    shot('props-street')

    # 上坡三角度：坡下 / 坡上回望 / 侧面斜坡
    page.evaluate("document.getElementById('talk').click()")
    page.wait_for_timeout(600)
    page.evaluate("document.querySelector('[data-cmd=river]').click()")
    page.wait_for_timeout(1600)
    shot('slope-top-lookback')  # 河边回望村庄（坡顶）
    page.keyboard.down('ArrowRight'); page.wait_for_timeout(1900)
    page.keyboard.up('ArrowRight'); page.wait_for_timeout(500)
    shot('slope-side')
    page.keyboard.down('ArrowRight'); page.wait_for_timeout(1900)
    page.keyboard.up('ArrowRight'); page.wait_for_timeout(500)
    page.keyboard.down('w'); page.wait_for_timeout(7000)
    page.keyboard.up('w'); page.wait_for_timeout(500)
    shot('slope-bottom')

    # 库存 0：手上为空（右手不出现）
    seed['bag'] = [0] * 12; seed['sel'] = 5
    page.evaluate('s=>previewStore.write(JSON.stringify(s))', seed)
    page.reload(); page.wait_for_timeout(1500)
    page.evaluate("document.getElementById('begin').click()")
    page.wait_for_function("()=>!document.getElementById('hud').hidden",
                           timeout=60000)
    page.wait_for_timeout(1800)
    tip = page.locator('#tip').inner_text()
    assert '手上没鞭炮' in tip, tip
    shot('hand-empty')

    for w, h in [(320, 568), (430, 932)]:
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(900)
        shot('size-%dx%d' % (w, h))
        box = page.locator('#buyBtn').bounding_box()
        assert box and box['x'] + box['width'] <= w + 1, (w, box)

    assert not errors, errors
    print('batch8 PASS')
    b.close()
