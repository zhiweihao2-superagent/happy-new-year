"""Batch-9 (NPC excluded): 3D props, old shop art + dangling held item,
slope terrain, red-packet/favor rules, day-night cycle, internet cafe."""
import sys, shutil, glob, os, json
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:3335/'
shots = sys.argv[2] if len(sys.argv) > 2 else '/tmp'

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
            "spent": 0, "earned": 0, "fine": 0, "fired": 0, "sel": 6,
            "sound": False, "stamps": [False] * 14,
            "commentUnlocked": [True] * 12, "followUnlocked": False,
            "favor": {}, "visitCount": {}, "chatCount": {}, "kicked": {},
            "clockT": 30, "clockAbs": 0}
    page.evaluate('s=>previewStore.write(JSON.stringify(s))', seed)
    page.reload()

    def shot(name, wait=700):
        page.wait_for_timeout(wait)
        page.screenshot(path=shots + '/batch9-' + name + '.png', timeout=60000)

    page.evaluate("document.getElementById('begin').click()")
    page.wait_for_function("()=>!document.getElementById('hud').hidden",
                           timeout=60000)
    page.wait_for_timeout(2000)
    shot('home-day-props-dangle')

    # 商店旧图
    page.evaluate("window.__ny.cmd('shop')"); page.wait_for_timeout(700)
    bg = page.evaluate("""()=>getComputedStyle(
      document.querySelector('.grid .item')).backgroundImage""")
    assert 'items.webp' in bg, bg
    shot('shop-old-art')
    page.evaluate("document.querySelector('[data-cmd=close]').click()")
    page.wait_for_timeout(500)

    # 红包/好感：首次提醒 -> 聊天涨好感封顶 -> 要红包 -> 再要被拦
    r = page.evaluate("""()=>{
      const ny = window.__ny, out = {};
      ny.cmd('host:刘奶奶');
      ny.cmd('greetHost:刘奶奶');
      out.warned = document.getElementById('sheet').textContent.includes('先聊聊天');
      for (let i = 0; i < 12; i++) ny.cmd('chatHost:刘奶奶');
      out.favor = ny.state().favor['刘奶奶'];
      out.gained = ny.state().favorGainToday['刘奶奶'];
      const m0 = ny.state().money;
      ny.cmd('greetHost:刘奶奶');
      out.got = +(ny.state().money - m0).toFixed(1);
      out.cd = ny.greetCooldown('刘奶奶');
      const m1 = ny.state().money;
      ny.cmd('greetHost:刘奶奶');
      out.secondBlocked = ny.state().money === m1;
      ny.cmd('close');
      out.cdAfterExit = ny.greetCooldown('刘奶奶');
      ny.advanceClock(61);
      out.cdAfterWait = ny.greetCooldown('刘奶奶');
      return out;
    }""")
    print('host', r, flush=True)
    assert r['warned'] and r['gained'] <= 18 and r['favor'] <= 18
    assert r['got'] > 0 and r['cd'] == -1 and r['secondBlocked']
    assert r['cdAfterExit'] > 0 and r['cdAfterWait'] == 0

    # 昼夜
    r = page.evaluate("""()=>{
      const ny = window.__ny, out = {};
      out.day = ny.dayNightState(30);
      out.night = ny.dayNightState(300);
      const d0 = ny.state().day;
      ny.advanceClock(400);
      out.toast = document.getElementById('toast').textContent;
      out.speech = document.getElementById('speech').textContent;
      ny.advanceClock(300);
      out.dayAfter = ny.state().day - d0;
      return out;
    }""")
    print('daynight', r, flush=True)
    assert r['day']['nightFactor'] == 0 and r['night']['nightFactor'] == 1
    assert '饺子' in r['toast'] or '饺子' in r['speech']
    assert r['dayAfter'] >= 1
    page.evaluate("window.__ny.advanceClock(300)")
    shot('street-night')

    # 黑网吧
    page.evaluate("window.__ny.cmd('close'); window.__ny.cmd('cafeGo')")
    page.wait_for_timeout(1200)
    shot('cafe-outside')
    page.wait_for_timeout(400)
    # 推门按钮
    if page.locator('#door').is_visible():
        page.tap('#door'); page.wait_for_timeout(800)
    shot('cafe-inside')
    sheet = page.locator('#sheet').inner_text()
    print('cafe sheet', sheet[:120])
    assert '网吧' in sheet or '开机' in sheet
    m0 = page.evaluate("window.__ny.state().money")
    page.evaluate("window.__ny.cmd('cafe:3')")
    page.wait_for_timeout(500)
    m1 = page.evaluate("window.__ny.state().money")
    assert abs((m0 - m1) - 5) < 0.01, (m0, m1)
    d0 = page.evaluate("window.__ny.state().day")
    page.evaluate("window.__ny.cmd('cafe:all')")
    page.wait_for_timeout(500)
    assert page.evaluate("window.__ny.state().day") == d0 + 1
    shot('cafe-allnight')
    page.evaluate("window.__ny.cmd('close')")

    # 坡道/河边
    page.evaluate("window.__ny.cmd('river')")
    page.wait_for_timeout(1500)
    shot('slope-river')

    # 小屏/大屏 UI 不遮挡冒烟
    for w, h, name in [(320, 568, 'small'), (430, 932, 'large')]:
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(600)
        shot('ui-' + name, 300)

    print('pageerrors', errors)
    assert not errors, errors
    b.close()
print('batch9 PASS')
