"""Batch-4: NPC colour grade, realistic scenery, interior panel not covering
host, firework FX world-anchored, hand vs ground item same look.
Run against a local copy of the Pages build (preview-store included)."""
import sys, shutil, io, glob, os
from PIL import Image
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:3335/'
shots = sys.argv[2] if len(sys.argv) > 2 else '/tmp'

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=shutil.which('chromium') or sorted(glob.glob(os.path.expanduser('~/.cache/ms-playwright/chromium-*/chrome-linux64/chrome')))[-1],
                          args=['--enable-unsafe-swiftshader'])
    page = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(30000)
    page.goto(url)
    seed = {"money": 500, "day": 1, "bag": [3] * 12,
            "visits": [0, 0], "left": 0, "rounds": 0, "wood": False,
            "spent": 0, "earned": 0, "fine": 0, "fired": 0, "sel": 10,
            "sound": True, "stamps": [False] * 12,
            "commentUnlocked": [True] * 12, "followUnlocked": False}
    page.evaluate('s=>previewStore.write(JSON.stringify(s))', seed)
    page.reload()

    def shot(name):
        page.wait_for_timeout(400)
        page.screenshot(path=shots + '/batch4-' + name + '.png', timeout=60000)

    def tap(k):
        if not page.locator('[data-cmd="' + k + '"]:visible').count() and page.locator('#talk:visible').count():
            page.tap('#talk'); page.wait_for_timeout(400)
        page.locator('[data-cmd="' + k + '"]:visible').last.tap()

    def drag(x1, y1, x2, y2):
        page.mouse.move(x1, y1)
        page.mouse.down()
        page.mouse.move(x2, y2, steps=8)
        page.mouse.up()
        page.wait_for_timeout(350)

    def bright_centroid_x():
        img = Image.open(io.BytesIO(page.screenshot())).convert('RGB')
        w, h = img.size
        px = img.load()
        sx = n = 0
        for y in range(0, int(h * 0.62), 3):
            for x in range(0, w, 3):
                r, g, bl = px[x, y]
                if r > 200 and g > 120 and r - bl > 70:  # firework sparks
                    sx += x
                    n += 1
        return (sx / n if n > 25 else None), n

    page.evaluate("document.getElementById('begin').click()")
    page.wait_for_function("()=>!document.getElementById('hud').hidden", timeout=60000)
    page.wait_for_timeout(1800)
    shot('home-scenery')

    # --- street: NPC close-up should blend with background (graded)
    tap('street') if page.locator('[data-cmd="street"]:visible').count() else None
    page.wait_for_timeout(1500)
    shot('street-npc')
    drag(195, 430, 275, 430)  # look right toward 刘奶奶
    shot('npc-close')
    drag(275, 430, 195, 430)

    # --- neighbour interior: panel small, host visible
    tap('home')
    page.wait_for_timeout(900)
    page.keyboard.down('a')
    page.wait_for_function(
        "()=>{const d=document.getElementById('door');"
        "return !d.hidden&&d.textContent.includes('王奶奶家')}", timeout=60000)
    page.keyboard.up('a')
    page.tap('#door')
    page.wait_for_selector('#veil.bg-in-wang:not([hidden])')
    page.wait_for_timeout(700)
    box = page.locator('#sheet').bounding_box()
    assert box and box['height'] < 844 * 0.36, ('panel too tall', box)
    shot('interior-wang')
    tap('close')
    page.wait_for_selector('#veil[hidden]', state='attached')
    tap('sky')
    page.wait_for_timeout(1000)
    page.keyboard.down('w')
    page.keyboard.down('a')
    page.wait_for_function(
        "()=>{const d=document.getElementById('door');"
        "return !d.hidden&&d.textContent.includes('孙爷爷家')}", timeout=90000)
    page.keyboard.up('w')
    page.keyboard.up('a')
    page.tap('#door')
    page.wait_for_selector('#veil.bg-in-sun:not([hidden])')
    page.wait_for_timeout(700)
    box = page.locator('#sheet').bounding_box()
    assert box and box['height'] < 844 * 0.36, ('sun panel too tall', box)
    shot('interior-sun')
    tap('close')
    page.wait_for_selector('#veil[hidden]', state='attached')

    # --- hand vs ground: same item (组合礼花 sel=10) at night square
    tap('sky')
    page.wait_for_timeout(1200)
    shot('night-scenery')
    shot('hand-item')
    page.tap('#action')  # 放地上
    page.wait_for_function(
        "()=>document.getElementById('action').textContent.includes('划火柴')",
        timeout=60000)
    page.wait_for_timeout(700)
    shot('ground-item')

    # --- FX world-anchored: strike, then turn view; sparks must move with world
    fired = page.evaluate('JSON.parse(previewStore.read()).fired')
    page.tap('#action')  # 划火柴
    page.wait_for_function(
        'f=>JSON.parse(previewStore.read()).fired>f', arg=fired, timeout=90000)
    page.wait_for_timeout(1600)
    shot('fx-front')
    cx1, n1 = bright_centroid_x()
    drag(195, 430, 330, 430)  # turn right: world FX should shift left / leave
    shot('fx-turned')
    cx2, n2 = bright_centroid_x()
    print('fx centroid', cx1, n1, '->', cx2, n2)
    assert cx1 is not None, 'no firework sparks captured front'
    assert cx2 is None or cx2 < cx1 - 25 or n2 < n1 * 0.7, \
        ('FX followed view instead of staying in world', cx1, cx2, n1, n2)
    page.wait_for_timeout(7000)


    # --- aim parabola while charging: trajectory + landing ring, land==mark
    page.set_viewport_size({'width': 390, 'height': 844})
    tap('sky')
    page.wait_for_timeout(1000)
    page.tap('#barToggle'); page.wait_for_timeout(300); page.locator('[data-cmd="bar:2"]:visible').last.tap()  # 小蜜蜂
    page.wait_for_timeout(900)
    page.mouse.move(195, 400)
    page.mouse.down()
    page.wait_for_timeout(1100)  # press-hold: light + charge, aim shows
    shot('aim-charge')
    land = page.evaluate("document.getElementById('charge').dataset.land")
    print('aim land mark', land)
    assert land, 'no landing mark while charging'
    page.mouse.up()  # release: flies along parabola
    page.wait_for_timeout(650)
    shot('aim-flight')
    page.wait_for_function(
        "()=>document.getElementById('charge').dataset.dropped",
        timeout=30000)
    dropped = page.evaluate("document.getElementById('charge').dataset.dropped")
    print('dropped at', dropped)
    lx, lz = [float(v) for v in land.split(',')]
    dx, dz = [float(v) for v in dropped.split(',')]
    assert abs(lx - dx) < 0.6 and abs(lz - dz) < 0.6, \
        ('landing differs from mark', land, dropped)
    page.wait_for_timeout(4000)

    # --- three sizes
    for w, h in [(320, 568), (430, 932)]:
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(900)
        shot(f'size-{w}x{h}')
        bar = page.locator('#bar').bounding_box()
        nav = page.locator('#nav').bounding_box()
        assert bar and nav and bar['y'] + bar['height'] <= nav['y'] + 2, (w, bar, nav)

    assert not errors, errors
    print('batch4 ok')
    b.close()
