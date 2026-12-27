"""Batch-6: slope/backdrop seams, roofs, wall texture, chat-once-per-visit,
buy/backpack bottom UI, incense flame alignment, realistic props.
Run against local Pages build."""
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
    page.set_default_timeout(30000)
    page.goto(url)
    seed = {"money": 500, "day": 1, "bag": [3] * 12,
            "visits": [0, 0], "left": 0, "rounds": 0, "wood": False,
            "spent": 0, "earned": 0, "fine": 0, "fired": 0, "sel": 6,
            "sound": False, "stamps": [False] * 14,
            "commentUnlocked": [True] * 12, "followUnlocked": False,
            "favor": {}, "visitCount": {}, "chatCount": {}, "kicked": {}}
    page.evaluate('s=>previewStore.write(JSON.stringify(s))', seed)
    page.reload()

    def shot(name):
        page.wait_for_timeout(500)
        page.screenshot(path=shots + '/batch6-' + name + '.png', timeout=60000)

    def tap(k):
        if not page.locator('[data-cmd="' + k + '"]:visible').count() and page.locator('#talk:visible').count():
            page.tap('#talk'); page.wait_for_timeout(400)
        loc = page.locator('[data-cmd="' + k + '"]:visible').last
        try:
            loc.tap(timeout=8000)
        except Exception:
            page.evaluate('k=>{const e=[...document.querySelectorAll("[data-cmd]")].filter(x=>x.dataset.cmd===k&&x.getBoundingClientRect().width>0);e[e.length-1].click()}', k)
        page.wait_for_timeout(500)

    def save():
        return json.loads(page.evaluate('previewStore.read()'))

    def drag(dx, dy=0):
        page.mouse.move(195, 430); page.mouse.down()
        page.mouse.move(195 + dx, 430 + dy, steps=2); page.mouse.up()
        page.wait_for_timeout(600)

    page.evaluate("document.getElementById('begin').click()")
    page.wait_for_function("()=>!document.getElementById('hud').hidden", timeout=60000)
    page.wait_for_timeout(2000)
    # bottom: no resident item row; buy + backpack entries visible
    assert page.locator('#bar').count() == 0, 'item row should be gone'
    assert page.locator('#buyBtn:visible').count() == 1
    assert page.locator('#bagBtn:visible').count() == 1
    shot('courtyard-props')   # snowman/wood/plum/oranges + incense flame closeup
    shot('incense-flame')

    # backpack pick -> directly in hand
    page.tap('#bagBtn'); page.wait_for_timeout(600)
    shot('backpack-pick')
    tap('pick:2')  # 小蜜蜂
    page.wait_for_timeout(800)
    assert save()['sel'] == 2, save()['sel']
    assert page.locator('#veil:visible').count() == 0
    shot('picked-in-hand')

    # buy entry -> shop directly
    page.tap('#buyBtn'); page.wait_for_timeout(700)
    assert '小卖铺' in page.locator('#sheet').inner_text()
    shot('buy-shop')
    tap('close')

    # chat once per visit
    tap('visit'); tap('host:王奶奶')
    tap('chatHost:王奶奶')
    assert save()['favor']['王奶奶'] == 6, save()['favor']
    tap('chatHost:王奶奶')  # second chat same visit: no gain
    assert save()['favor']['王奶奶'] == 6, save()['favor']
    assert '刚聊过' in page.locator('#sheet').inner_text()
    shot('chat-once')
    tap('close')  # leave
    tap('visit'); tap('host:王奶奶')
    tap('chatHost:王奶奶')  # new visit: gains again (+5)
    assert save()['favor']['王奶奶'] == 11, save()['favor']
    tap('close')

    # street panorama: roofs + wall + props
    tap('street'); page.wait_for_timeout(1400)
    shot('street-roofs')
    drag(120)  # look right: houses with roofs, bench/jar
    shot('street-right')
    drag(-240)  # look left
    shot('street-left')
    drag(120)

    # slope + riverbank multi-angle
    page.wait_for_function("()=>!document.getElementById('talk').hidden", timeout=60000)
    page.evaluate("document.getElementById('talk').click()"); page.wait_for_timeout(800)
    print('sheet:', page.locator('#sheet').inner_text()[:120].replace(chr(10),' '))
    page.evaluate("document.querySelector('[data-cmd=river]').click()"); page.wait_for_timeout(1500)
    assert any(k in page.locator('#where').inner_text() for k in ('村口','河边')), page.locator('#where').inner_text()  # slope bottom is night zone, river zone starts z<-36.8
    shot('slope-bottom')
    page.keyboard.down('w'); page.wait_for_timeout(9000); page.keyboard.up('w')
    page.wait_for_timeout(600)
    shot('slope-top')
    page.keyboard.down('w'); page.wait_for_timeout(9000); page.keyboard.up('w')
    page.wait_for_timeout(600)
    shot('riverbank')
    page.keyboard.down('ArrowRight'); page.wait_for_timeout(1900); page.keyboard.up('ArrowRight')
    page.wait_for_timeout(500); shot('river-ice')  # east: ice + reeds
    page.keyboard.down('ArrowRight'); page.wait_for_timeout(1900); page.keyboard.up('ArrowRight')
    page.wait_for_timeout(500); shot('river-lookback')  # south: village
    page.keyboard.down('ArrowRight'); page.wait_for_timeout(1900); page.keyboard.up('ArrowRight')
    page.wait_for_timeout(500)  # west: sealed fence
    shot('river-west')

    # sizes
    for w, h in [(320, 568), (430, 932)]:
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(900)
        shot(f'size-{w}x{h}')
        for sel in ['#pad', '#action', '#talk', '#buyBtn', '#bagBtn']:
            box = page.locator(sel).bounding_box()
            assert box and box['y'] + box['height'] <= h + 2, (sel, box, h)
            assert box['x'] + box['width'] <= w + 2, (sel, box, w)
    assert not errors, errors
    print('batch6 PASS')
    b.close()
