"""Batch-5: snow piles, riverbank/slope/ice slide/crack, move while burning,
一千响 perf, visit/favor system, dialogue bottom, realistic hands.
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
        page.wait_for_timeout(450)
        page.screenshot(path=shots + '/batch5-' + name + '.png', timeout=60000)

    def tap(k):
        if not page.locator('[data-cmd="' + k + '"]:visible').count() and page.locator('#talk:visible').count():
            page.tap('#talk'); page.wait_for_timeout(400)
        page.locator('[data-cmd="' + k + '"]:visible').last.tap()
        page.wait_for_timeout(500)

    def save():
        return json.loads(page.evaluate('previewStore.read()'))

    page.evaluate("document.getElementById('begin').click()")
    page.wait_for_function("()=>!document.getElementById('hud').hidden", timeout=60000)
    page.wait_for_timeout(1800)
    # dialogue bottom: nav hidden, bar collapsed, talk+barToggle visible
    assert page.locator('#talk:visible').count() == 1
    assert page.locator('#buyBtn:visible').count() == 1
    assert page.locator('#bagBtn:visible').count() == 1
    assert page.locator('#bar').count() == 0, 'no resident item row'
    assert page.locator('#nav:visible').count() == 0, 'nav should not pile at bottom'
    shot('dialogue-bottom')
    shot('hands-home')

    # snow piles along wall: walk street, look right
    tap('street'); page.wait_for_timeout(1200)
    page.mouse.move(195, 430); page.mouse.down()
    page.mouse.move(300, 470, steps=8); page.mouse.up()
    page.wait_for_timeout(600)
    shot('snow-piles')
    page.mouse.move(300, 470); page.mouse.down()
    page.mouse.move(195, 430, steps=8); page.mouse.up()

    # visit/favor: chat raises favor, greet pays, repeat decays, eventually kicked
    tap('visit')
    shot('visit-list')
    tap('host:王奶奶')
    shot('host-dialogue')
    tap('chatHost:王奶奶')
    s = save(); assert s['favor']['王奶奶'] == 6, s['favor']
    shot('chat-favor')
    m0 = save()['money']
    tap('greetHost:王奶奶')
    s = save(); first = s['money'] - m0
    assert 30 < first < 33, first  # 30*(1+0.8*0.06)=31.4
    m1 = s['money']
    tap('greetHost:王奶奶')
    s = save(); second = s['money'] - m1
    assert 0 < second < first * 0.6, (first, second)
    shot('greet-decay')
    for _ in range(8):
        if page.locator('[data-cmd="greetHost:王奶奶"]:visible').count():
            tap('greetHost:王奶奶')
        if '被赶出来' in page.locator('#sheet').inner_text():
            break
    assert '被赶出来' in page.locator('#sheet').inner_text(), page.locator('#sheet').inner_text()
    assert save()['kicked']['王奶奶'] == 1
    shot('kicked-out')
    tap('close')

    # riverbank via dialogue
    tap('river'); page.wait_for_timeout(1500)
    shot('slope')
    page.keyboard.down('w')
    page.wait_for_timeout(16000)
    page.keyboard.up('w')
    page.wait_for_timeout(600)
    shot('riverbank')
    pos = page.evaluate("document.getElementById('charge').dataset.pos")
    print('pos after slope', pos)
    # turn right (east) toward ice, walk/slide
    page.mouse.move(120, 430); page.mouse.down()
    page.mouse.move(330, 430, steps=10); page.mouse.up()
    page.wait_for_timeout(500)
    shot('ice-view')
    page.keyboard.down('w'); page.wait_for_timeout(26000); page.keyboard.up('w')
    page.wait_for_timeout(400)
    pos1 = page.evaluate("document.getElementById('charge').dataset.pos")
    page.wait_for_timeout(1600)  # inertia slide continues
    pos2 = page.evaluate("document.getElementById('charge').dataset.pos")
    print('ice pos', pos1, '->', pos2)
    shot('ice-slide')

    # 一千响 on ice: place, strike, player can move while sounding, crack ice
    page.tap('#bagBtn'); page.wait_for_timeout(400)
    page.locator('[data-cmd="pick:6"]:visible').last.tap()
    page.wait_for_timeout(900)
    shot('hands-charge')
    page.tap('#action')  # 放地上
    page.wait_for_function(
        "()=>document.getElementById('action').textContent.includes('划火柴')",
        timeout=60000)
    page.wait_for_timeout(600)
    before = page.evaluate("document.getElementById('charge').dataset.pos")
    fired0 = save()['fired']
    page.tap('#action')  # 划火柴
    page.wait_for_function('f=>JSON.parse(previewStore.read()).fired>f', arg=fired0, timeout=90000)
    page.wait_for_timeout(900)
    page.keyboard.down('s'); page.wait_for_timeout(2600); page.keyboard.up('s')
    after = page.evaluate("document.getElementById('charge').dataset.pos")
    print('move while burning', before, '->', after)
    assert before != after, 'player should move while firecracker sounds'
    shot('ice-crack')
    page.wait_for_timeout(16000)
    stats = json.loads(page.evaluate("document.getElementById('charge').dataset.fx"))
    print('fx stats', stats)
    assert stats['peak'] < 330, stats
    s = save()
    print('stamps', s['stamps'])
    assert s['stamps'][13], 'ice crack stamp'

    # sizes
    for w, h in [(320, 568), (430, 932)]:
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(900)
        shot(f'size-{w}x{h}')
        for sel in ['#pad', '#action', '#talk']:
            box = page.locator(sel).bounding_box()
            assert box and box['y'] + box['height'] <= h + 2, (sel, box, h)
    assert not errors, errors
    print('batch5 PASS')
    b.close()
