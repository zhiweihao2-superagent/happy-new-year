"""Batch-3: realistic NPC/buildings, placed firecracker world-anchored,
drag-look direction, differentiated neighbour interiors with hosts.
Run against a local copy of the Pages build (preview-store included)."""
import sys, shutil, glob, os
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
    page.evaluate('document.fonts.ready')
    seed = {"money": 500, "day": 1, "bag": [3] * 12,
            "visits": [0, 0], "left": 0, "rounds": 0, "wood": False,
            "spent": 0, "earned": 0, "fine": 0, "fired": 0, "sel": 10,
            "sound": True, "stamps": [False] * 12,
            "commentUnlocked": [True] * 12, "followUnlocked": False}
    page.evaluate('s=>previewStore.write(JSON.stringify(s))', seed)
    page.reload()

    def shot(name):
        page.wait_for_timeout(400)
        page.screenshot(path=shots + '/batch3-' + name + '.png', timeout=60000)

    def tap(k):
        if not page.locator('[data-cmd="' + k + '"]:visible').count() and page.locator('#talk:visible').count():
            page.tap('#talk'); page.wait_for_timeout(400)
        page.locator('[data-cmd="' + k + '"]:visible').last.tap()

    def state():
        return page.evaluate('JSON.parse(previewStore.read())')

    def drag(x1, y1, x2, y2):
        page.mouse.move(x1, y1)
        page.mouse.down()
        page.mouse.move(x2, y2, steps=8)
        page.mouse.up()
        page.wait_for_timeout(500)

    def tag_x(cmd):
        return page.evaluate(
            'c=>{const n=document.querySelector(\'[data-cmd="\'+c+\'"]\');'
            'return n&&!n.hidden?n.getBoundingClientRect().left:null}', cmd)

    page.evaluate("document.getElementById('begin').click()")
    page.wait_for_function("()=>!document.getElementById('hud').hidden", timeout=60000)
    page.wait_for_timeout(1500)
    shot('home')

    # --- drag right = look right: fixed world objects move LEFT on screen
    before = tag_x('snow')
    drag(195, 430, 335, 430)
    after = tag_x('snow')
    shot('look-right')
    assert before is not None and (after is None or after < before - 20), \
        ('drag right should turn view right', before, after)
    drag(335, 430, 195, 430)  # drag back left = look left, restore view
    page.wait_for_timeout(600)
    back = tag_x('snow')
    assert back is not None and abs(back - before) < 30, ('look back', before, back)

    # --- place a big firework: it must stay where placed when view turns
    fired = state()['fired']
    page.tap('#action')  # 放地上 -> goes to night square, lowers item
    page.wait_for_function(
        "()=>document.getElementById('action').textContent.includes('划火柴')",
        timeout=60000)
    page.wait_for_timeout(800)
    shot('placed-front')
    drag(195, 430, 360, 430)  # turn right hard; item must leave centre
    shot('placed-turned')
    drag(360, 430, 195, 430)  # turn back; item back in centre
    page.wait_for_timeout(600)
    shot('placed-back')
    page.tap('#action')  # 划火柴
    page.wait_for_function(
        'f=>JSON.parse(previewStore.read()).fired>f', arg=fired, timeout=90000)
    page.wait_for_timeout(2500)
    shot('night-npc')

    # --- neighbour interiors: each different, host present (bg class + text)
    tap('home')
    page.wait_for_timeout(1000)
    page.keyboard.down('a')
    page.wait_for_function(
        "()=>{const d=document.getElementById('door');"
        "return !d.hidden&&d.textContent.includes('王奶奶家')}", timeout=60000)
    page.keyboard.up('a')
    page.tap('#door')
    page.wait_for_selector('#veil.bg-in-wang:not([hidden])')
    assert '织红毛衣' in page.inner_text('#sheet')
    shot('interior-wang')
    tap('close')
    page.wait_for_selector('#veil[hidden]', state='attached')
    tap('home')
    page.wait_for_timeout(800)
    page.keyboard.down('d')
    page.wait_for_function(
        "()=>{const d=document.getElementById('door');"
        "return !d.hidden&&d.textContent.includes('二婶家')}", timeout=60000)
    page.keyboard.up('d')
    page.tap('#door')
    page.wait_for_selector('#veil.bg-in-er:not([hidden])')
    assert '丸子' in page.inner_text('#sheet')
    shot('interior-er')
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
    shot('street-npc-facade')
    page.tap('#door')
    page.wait_for_selector('#veil.bg-in-sun:not([hidden])')
    assert '象棋' in page.inner_text('#sheet')
    shot('interior-sun')
    tap('close')
    page.wait_for_selector('#veil[hidden]', state='attached')

    # --- three screen sizes, no UI overlap crash
    for w, h in [(320, 568), (430, 932)]:
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(900)
        shot(f'size-{w}x{h}')
        bar = page.locator('#bar').bounding_box()
        nav = page.locator('#nav').bounding_box()
        assert bar and nav and bar['y'] + bar['height'] <= nav['y'] + 2, (w, bar, nav)

    assert not errors, errors
    print('batch3 ok')
    b.close()
