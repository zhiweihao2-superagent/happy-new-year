"""Batch-1 benchmark features: item bar, comment unlock, charge throw,
fuse prompt, stamp book, pause menu, and three screen sizes.
Run against a local copy of the Pages build (preview-store included)."""
import sys, shutil, glob, os, json
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:3335/'
shots = sys.argv[2] if len(sys.argv) > 2 else '/tmp'

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=shutil.which('chromium') or sorted(glob.glob(os.path.expanduser('~/.cache/ms-playwright/chromium-*/chrome-linux64/chrome')))[-1],
                          args=['--enable-unsafe-swiftshader'])
    page = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(8000)
    page.goto(url)
    page.evaluate('document.fonts.ready')
    seed = {"money": 200, "day": 1, "bag": [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            "visits": [0, 0], "left": 0, "rounds": 0, "wood": False,
            "spent": 0, "earned": 0, "fine": 0, "fired": 0, "sel": 1,
            "sound": True}
    page.evaluate('s=>previewStore.write(JSON.stringify(s))', seed)
    page.reload()

    def shot(name):
        page.wait_for_timeout(350)
        page.screenshot(path=shots + '/batch1-' + name + '.png', timeout=60000)

    def tap(k):
        page.locator('[data-cmd="' + k + '"]:visible').last.tap(timeout=30000)

    def state():
        return page.evaluate('JSON.parse(previewStore.read())')

    def start():
        page.evaluate("document.getElementById('begin').click()")
        page.wait_for_selector('#hud:not([hidden])')
        page.wait_for_timeout(2500)

    start()
    # bottom item bar: 12 items, 3 comment-locked
    assert page.locator('#bar button').count() == 12
    assert page.locator('#bar button.lock').count() == 3
    assert '年味簿 0/12' in page.inner_text('#stamps')
    shot('home-390x844')

    # comment unlock sheet for 鸿运满天
    tap('bar:11')
    page.wait_for_selector('[data-cmd="unlockDone:11"]')
    shot('unlock')
    tap('unlockDone:11')
    assert state()['commentUnlocked'][11] is True
    page.wait_for_selector('#sheet .close')
    page.tap('#sheet .close', timeout=30000)

    # charge throw with 摔炮: hold ~1.2s for full power
    tap('bar:0')
    box = page.locator('#action').bounding_box()
    page.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
    page.mouse.down()
    page.wait_for_timeout(700)
    assert page.locator('#charge').is_visible()
    assert '预估' in page.inner_text('#charge')
    shot('charge')
    page.wait_for_timeout(2500)
    page.mouse.up()
    page.wait_for_function('()=>JSON.parse(previewStore.read()).fired>0')
    page.wait_for_timeout(1200)
    st = state()
    assert st['stamps'][0] is True, 'home stamp'
    assert st['stamps'][10] is True, 'charge stamp'
    assert '年味簿 2/12' in page.inner_text('#stamps')

    # pause menu + follow unlock placeholder
    page.tap('#pause')
    page.wait_for_selector('[data-cmd="follow"]')
    assert '今夜已放' in page.inner_text('#sheet')
    shot('pause')
    tap('follow')
    tap('followDone')
    assert state()['followUnlocked'] is True
    tap('close')

    # stamp book panel
    page.tap('#stamps')
    page.wait_for_selector('.stampGrid')
    assert page.locator('.stampGrid div').count() == 12
    assert page.locator('.stampGrid div.got').count() == 2
    shot('stamps')
    tap('close')

    # throwable: press-and-hold the scene to light + charge, release to cast
    tap('bar:2')
    fired = state()['fired']
    page.mouse.move(195, 320)
    page.mouse.down()
    page.wait_for_function("()=>!document.getElementById('charge').hidden", timeout=8000)
    assert page.locator('#fuse').is_visible()
    assert '引线' in page.inner_text('#fuse')
    page.screenshot(path=shots + '/batch1-fuse.png')
    page.wait_for_timeout(700)
    page.mouse.up()
    page.wait_for_function(
        'f=>JSON.parse(previewStore.read()).fired>f', arg=fired, timeout=9000)
    page.wait_for_selector('#bar:not([hidden])', timeout=15000)

    # three screen sizes: bar must not overlap pad / action / nav
    for w, h in [(320, 568), (390, 844), (430, 932)]:
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(500)
        rects = page.evaluate("""()=>{
          const r=id=>{const b=document.getElementById(id).getBoundingClientRect();
            return {l:b.left,t:b.top,r:b.right,b:b.bottom,w:b.width,h:b.height}};
          return {bar:r('bar'),pad:r('pad'),action:r('action'),nav:r('nav'),
                  pause:r('pause'),stamps:r('stamps'),sound:r('sound')};
        }""")
        print('rects',w,h,rects)
        def overlap(a, c):
            return a['l'] < c['r'] and c['l'] < a['r'] and a['t'] < c['b'] and c['t'] < a['b']
        for other in ['pad', 'action', 'nav']:
            assert not overlap(rects['bar'], rects[other]), (w, h, other, rects)
        assert rects['bar']['b'] <= h and rects['nav']['b'] <= h + 1
        assert rects['pause']['w'] >= 44 and rects['pause']['h'] >= 44
        shot('size-%dx%d' % (w, h))
        print('size', w, h, 'bar', rects['bar'], 'nav top', rects['nav']['t'])

    assert not errors, errors
    print('PASS bar/unlock/charge/fuse/stamps/pause/sizes')
    b.close()
