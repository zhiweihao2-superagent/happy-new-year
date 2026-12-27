"""Batch-7: frozen river fills backdrop boundary, no red/yellow lines on ice,
360 backdrop ring blending into night sky, firework FX optimisation
(1000-cracker smaller/shorter, particle peak halved).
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
        page.screenshot(path=shots + '/batch7-' + name + '.png', timeout=60000)

    def tap(k):
        for _ in range(3):
            hit = page.evaluate('k=>{const e=[...document.querySelectorAll("[data-cmd]")].filter(x=>x.dataset.cmd===k&&x.getBoundingClientRect().width>0);if(e.length){e[e.length-1].click();return true}return false}', k)
            if hit:
                break
            if page.locator('#talk:visible').count():
                page.tap('#talk'); page.wait_for_timeout(500)
        else:
            raise AssertionError('cmd not found: ' + k)
        page.wait_for_timeout(500)

    def save():
        return json.loads(page.evaluate('previewStore.read()'))

    def drag(dx, dy=0):
        page.mouse.move(195, 430); page.mouse.down()
        page.mouse.move(195 + dx, 430 + dy, steps=2); page.mouse.up()
        page.wait_for_timeout(600)

    def turn(key, ms=1900):
        page.keyboard.down(key); page.wait_for_timeout(ms); page.keyboard.up(key)
        page.wait_for_timeout(500)

    page.evaluate("document.getElementById('begin').click()")
    page.wait_for_function("()=>!document.getElementById('hud').hidden", timeout=60000)
    page.wait_for_timeout(2000)

    # backdrop ring from courtyard/street: four directions
    tap('street'); page.wait_for_timeout(1400)
    shot('backdrop-north')
    turn('ArrowRight'); shot('backdrop-east')
    turn('ArrowRight'); shot('backdrop-south')
    turn('ArrowRight'); shot('backdrop-west')
    turn('ArrowRight')  # back north

    # riverbank: ice fills to backdrop, no red/yellow lines
    page.evaluate("document.getElementById('talk').click()"); page.wait_for_timeout(800)
    page.evaluate("document.querySelector('[data-cmd=river]').click()")
    page.wait_for_timeout(1500)
    page.keyboard.down('w'); page.wait_for_timeout(9000); page.keyboard.up('w')
    page.keyboard.down('w'); page.wait_for_timeout(9000); page.keyboard.up('w')
    page.wait_for_timeout(600)
    shot('riverbank-north')       # ice/platform meet backdrop, sky blend
    turn('ArrowRight'); shot('ice-east-nolines')   # frozen river to backdrop
    turn('ArrowRight'); shot('river-lookback-south')
    turn('ArrowRight'); shot('river-west')
    turn('ArrowRight')

    # 一千响: smaller/shorter, peak halved vs batch5 (156), frame times sampled
    page.tap('#bagBtn'); page.wait_for_timeout(400)
    page.locator('[data-cmd="pick:6"]:visible').last.tap()
    page.wait_for_timeout(900)
    page.tap('#action')  # 放地上
    page.wait_for_function(
        "()=>document.getElementById('action').textContent.includes('划火柴')",
        timeout=60000)
    page.wait_for_timeout(600)
    fired0 = save()['fired']
    page.evaluate("""() => { window.__frames = []; let last = performance.now();
      const loop = (t) => { window.__frames.push(t - last); last = t;
        if (window.__frames.length < 600) requestAnimationFrame(loop); };
      requestAnimationFrame(loop); }""")
    page.tap('#action')  # 划火柴
    page.wait_for_function('f=>JSON.parse(previewStore.read()).fired>f',
                           arg=fired0, timeout=90000)
    page.wait_for_timeout(2500)
    shot('thousand-burning')
    page.wait_for_timeout(9000)
    stats = json.loads(page.evaluate("document.getElementById('charge').dataset.fx"))
    frames = page.evaluate("window.__frames")
    frames = sorted(f for f in frames if 0 < f < 1000)
    med = frames[len(frames) // 2] if frames else -1
    p95 = frames[int(len(frames) * 0.95)] if frames else -1
    print('fx stats', stats, 'frame ms median', round(med, 1), 'p95', round(p95, 1),
          'frames', len(frames))
    assert stats['peak'] < 80, stats  # batch5 peak 156 -> halved

    # sizes
    for w, h in [(320, 568), (430, 932)]:
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(900)
        shot('size-%dx%d' % (w, h))
        box = page.locator('#buyBtn').bounding_box()
        assert box and box['x'] + box['width'] <= w + 1, (w, box)

    assert not errors, errors
    print('batch7 PASS')
    b.close()
