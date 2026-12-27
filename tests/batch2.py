"""Batch-2: press-and-hold screen to light+charge, enterable houses,
NPC reaction, village detail, three screen sizes.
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
    page.set_default_timeout(20000)
    page.goto(url)
    page.evaluate('document.fonts.ready')
    seed = {"money": 500, "day": 1, "bag": [3] * 12,
            "visits": [0, 0], "left": 0, "rounds": 0, "wood": False,
            "spent": 0, "earned": 0, "fine": 0, "fired": 0, "sel": 2,
            "sound": True,
            "stamps": [False] * 12,
            "commentUnlocked": [True] * 12, "followUnlocked": False}
    page.evaluate('s=>previewStore.write(JSON.stringify(s))', seed)
    page.reload()

    def shot(name):
        page.wait_for_timeout(350)
        page.screenshot(path=shots + '/batch2-' + name + '.png', timeout=60000)

    def tap(k):
        if not page.locator('[data-cmd="' + k + '"]:visible').count() and page.locator('#talk:visible').count():
            page.tap('#talk'); page.wait_for_timeout(400)
        page.locator('[data-cmd="' + k + '"]:visible').last.tap()

    def state():
        return page.evaluate('JSON.parse(previewStore.read())')

    page.evaluate("document.getElementById('begin').click()")
    page.wait_for_function("()=>!document.getElementById('hud').hidden", timeout=60000)
    page.wait_for_timeout(800)
    shot('home')

    # own house door prompt -> enter -> exit back to yard
    page.wait_for_selector('#door:not([hidden])')
    assert '自家屋里' in page.inner_text('#door')
    page.tap('#door')
    page.wait_for_selector('#veil.bg-home:not([hidden])')
    assert '自家屋里' in page.inner_text('#sheet')
    shot('interior-own')
    tap('close')
    page.wait_for_selector('#veil[hidden]', state='attached')

    # generic neighbour house: walk left to 王奶奶家 door, enter, exit
    page.keyboard.down('a')
    page.wait_for_function(
        "()=>{const d=document.getElementById('door');"
        "return !d.hidden&&d.textContent.includes('王奶奶家')}",
        timeout=60000)
    page.keyboard.up('a')
    page.tap('#door')
    page.wait_for_selector('#veil:not([hidden])')
    assert '王奶奶' in page.inner_text('#sheet')
    shot('interior-neighbor')
    tap('close')
    page.wait_for_selector('#veil[hidden]', state='attached')
    tap('home')  # 回到小院中央，避免贴着雪人/墙走不动
    page.wait_for_timeout(800)

    # press-and-hold the SCENE (not a button): ignite + charge, drag aim, release
    fired = state()['fired']
    page.mouse.move(195, 320)
    page.mouse.down()
    page.wait_for_function("()=>!document.getElementById('charge').hidden", timeout=30000)
    page.wait_for_timeout(400)
    assert '预估' in page.inner_text('#charge')
    assert page.locator('#fuse').is_visible(), 'fuse prompt on scene hold'
    shot('press-charge')
    page.mouse.move(245, 300, steps=6)
    page.wait_for_timeout(650)
    page.mouse.up()
    page.wait_for_function('f=>JSON.parse(previewStore.read()).fired>f',
                           arg=fired, timeout=60000)
    page.wait_for_timeout(500)
    shot('after-throw')
    page.wait_for_selector('#bar:not([hidden])', timeout=90000)

    # drag back to face down the street, then walk to stall / square
    page.mouse.move(245, 300)
    page.mouse.down()
    page.mouse.move(195, 320)
    page.mouse.up()
    page.wait_for_timeout(400)
    page.keyboard.down('w')
    for _ in range(8):
        if '村街' in page.inner_text('#where'):
            break
        page.wait_for_timeout(4000)
        key = 'd' if _ % 2 == 0 else 'a'
        page.keyboard.down(key)
        page.wait_for_timeout(900)
        page.keyboard.up(key)
    page.keyboard.up('w')
    if '村街' not in page.inner_text('#where'):
        # 软件渲染下走路极慢/易贴墙，兜底用地图去村街（走路已单独验证）
        tap('map')
        tap('street')
        page.wait_for_function(
            "()=>document.getElementById('where').textContent.includes('村街')",
            timeout=30000)
    page.wait_for_timeout(2500)
    page.wait_for_timeout(400)
    shot('street')
    page.keyboard.down('w')
    page.wait_for_function(
        "()=>document.getElementById('where').textContent.includes('村口')",
        timeout=120000)
    page.keyboard.up('w')
    page.wait_for_timeout(400)
    shot('night')

    # NPC reaction: throw near the kid at the square
    tap('bar:2')
    page.wait_for_timeout(300)
    fired = state()['fired']
    page.mouse.move(195, 320)
    page.mouse.down()
    page.wait_for_function("()=>!document.getElementById('charge').hidden", timeout=30000)
    page.wait_for_timeout(700)
    page.mouse.up()
    page.wait_for_function('f=>JSON.parse(previewStore.read()).fired>f',
                           arg=fired, timeout=60000)
    page.wait_for_selector('#speech:not([hidden])', timeout=6000)
    print('npc speech:', page.inner_text('#speech'))
    shot('npc-react')
    page.wait_for_selector('#bar:not([hidden])', timeout=90000)

    # family house interior via nav, then exit
    tap('visit')
    tap('family:0')
    page.wait_for_selector('#veil.bg-in-family0:not([hidden])')
    shot('interior-family')
    tap('close')
    page.wait_for_selector('#veil[hidden]', state='attached')

    # shop interior backdrop
    tap('shop')
    page.wait_for_selector('#veil.bg-shop:not([hidden])')
    shot('interior-shop')
    tap('close')
    page.wait_for_selector('#veil[hidden]', state='attached')

    # three screen sizes: bar must not overlap pad / action / nav
    for w, h in [(320, 568), (390, 844), (430, 932)]:
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(500)
        rects = page.evaluate("""()=>{
          const r=id=>{const b=document.getElementById(id).getBoundingClientRect();
            return {l:b.left,t:b.top,r:b.right,b:b.bottom,w:b.width,h:b.height}};
          return {bar:r('bar'),pad:r('pad'),action:r('action'),nav:r('nav')};
        }""")
        def overlap(a, c):
            return a['l'] < c['r'] and c['l'] < a['r'] and a['t'] < c['b'] and c['t'] < a['b']
        for other in ['pad', 'action', 'nav']:
            assert not overlap(rects['bar'], rects[other]), (w, h, other, rects)
        assert rects['bar']['b'] <= h and rects['nav']['b'] <= h + 1
        shot('size-%dx%d' % (w, h))
        print('size', w, h, 'ok')

    assert not errors, errors
    print('PASS press-hold charge/door/interiors/npc/sizes')
    b.close()
