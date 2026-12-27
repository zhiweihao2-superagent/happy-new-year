"""Batch-10: firecracker stall, decluttered bottom UI, realistic footprints,
dangling held item, free-look aim ignite a row of placed fireworks."""
import sys, shutil, glob, os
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
    seed = {"money": 500, "day": 1, "bag": [5] * 12,
            "visits": [0, 0], "left": 0, "rounds": 0, "wood": False,
            "spent": 0, "earned": 0, "fine": 0, "fired": 0, "sel": 6,
            "sound": False, "stamps": [False] * 14,
            "commentUnlocked": [True] * 12, "followUnlocked": False,
            "favor": {}, "visitCount": {}, "chatCount": {}, "kicked": {},
            "clockT": 300, "clockAbs": 0}
    page.evaluate('s=>previewStore.write(JSON.stringify(s))', seed)
    page.reload()

    def shot(name, wait=800):
        page.wait_for_timeout(wait)
        page.screenshot(path=shots + '/batch10-' + name + '.png', timeout=60000)

    page.evaluate("document.getElementById('begin').click()")
    page.wait_for_function("()=>!document.getElementById('hud').hidden",
                           timeout=60000)
    page.wait_for_timeout(2500)
    shot('home-dangle-ui')

    # 底部 UI 减负：buyBtn 不显示，bag 在顶部，常驻三件不重叠
    ui = page.evaluate("""()=>{
      const r = id => { const e = document.getElementById(id);
        const b = e.getBoundingClientRect();
        return {hidden: e.hidden, display: getComputedStyle(e).display,
          x: b.x, y: b.y, w: b.width, h: b.height}; };
      return {buy: r('buyBtn'), bag: r('bagBtn'), pad: r('pad'),
        talk: r('talk'), action: r('action'), setDown: r('setDown')};
    }""")
    print('ui', ui, flush=True)
    assert ui['buy']['display'] == 'none'
    assert ui['bag']['y'] < 200, ui['bag']
    for k in ('pad', 'talk', 'action'):
        assert ui[k]['h'] >= 44 and ui[k]['w'] >= 44, (k, ui[k])
    assert ui['pad']['x'] + ui['pad']['w'] <= ui['talk']['x'] + 4
    assert ui['talk']['x'] + ui['talk']['w'] <= ui['action']['x'] + 4

    # 鞭炮摊：走过去看摊面 + 交互购买（与小卖铺同价，只扣一次）
    page.evaluate("window.__ny.cmd('stallGo')")
    page.wait_for_timeout(1800)
    shot('stall')
    assert page.locator('#door').is_visible()
    assert '鞭炮摊' in page.locator('#door').inner_text()
    page.tap('#door'); page.wait_for_timeout(800)
    sheet = page.locator('#sheet').inner_text()
    print('stall sheet', sheet[:100], flush=True)
    assert '鞭炮摊' in sheet and '老周' in sheet
    shot('stall-shop')
    m0 = page.evaluate("window.__ny.state().money")
    bag0 = page.evaluate("window.__ny.state().bag[2]")
    page.evaluate("window.__ny.cmd('item:2')")
    page.wait_for_timeout(400)
    page.evaluate("window.__ny.cmd('buy:2')")
    page.wait_for_timeout(500)
    m1 = page.evaluate("window.__ny.state().money")
    bag1 = page.evaluate("window.__ny.state().bag[2]")
    assert abs((m0 - m1) - 3) < 0.01 and bag1 == bag0 + 1, (m0, m1, bag0, bag1)
    page.evaluate("window.__ny.cmd('close')")
    page.wait_for_timeout(500)

    # 脚印：走一段路生成脚印
    page.evaluate("window.__ny.cmd('street')")
    page.wait_for_timeout(1000)
    f0 = page.evaluate("window.__ny.world().footprints()")
    page.keyboard.down('w'); page.wait_for_timeout(9000); page.keyboard.up('w')
    page.wait_for_timeout(600)
    f1 = page.evaluate("window.__ny.world().footprints()")
    print('footprints', f0, f1, flush=True)
    assert f1 > f0 + 1
    shot('footprints')

    # 摆一排 + 自由视角准星点火：村口摆 3 个一千响，挨个点
    page.evaluate("""()=>{
      const ny = window.__ny;
      ny.cmd('sky');
      ny.state().sel = 6;
    }""")
    page.wait_for_timeout(1200)
    for n in range(3):
        page.evaluate("""(n)=>{
          const w = window.__ny.world();
          w.pos.x = -1.2 + n * 1.2; w.pos.z = -23.4;
          w.pos.yaw = 0; w.pos.pitch = -0.35;
        }""", n)
        page.wait_for_timeout(500)
        assert page.locator('#setDown').is_visible(), 'setDown hidden'
        page.tap('#setDown')
        page.wait_for_function(
            "n=>window.__ny.floor().length===n", arg=n + 1, timeout=30000)
        fl = page.evaluate("window.__ny.floor()")
        print('placed', n, fl, flush=True)
        assert len(fl) == n + 1 and fl[-1]['state'] == 'placed'
    shot('row-placed')
    bag_after_place = page.evaluate("window.__ny.state().bag[6]")

    # 退后对准第一个：准星拾取 + 点火按钮
    page.evaluate("""()=>{
      const w = window.__ny.world();
      w.pos.x = -1.2; w.pos.z = -21.2; w.pos.yaw = 0; w.pos.pitch = -0.28;
    }""")
    page.wait_for_timeout(1600)
    tgt = page.evaluate("window.__ny.targeted()")
    print('targeted', tgt, flush=True)
    assert tgt, 'crosshair did not pick placed item'
    assert page.locator('#igniteBtn').is_visible()
    assert not page.locator('#crosshair').is_hidden()
    shot('aim-ignite')
    page.tap('#igniteBtn')
    page.wait_for_timeout(600)
    st = page.evaluate("window.__ny.floor().map(o=>o.state)")
    print('after ignite', st, flush=True)
    assert 'lit' in st or 'burning' in st
    # 点火不重复扣库存
    assert page.evaluate("window.__ny.state().bag[6]") == bag_after_place
    # 燃放中自由转视角对准第二个再点（引线各自计时）
    page.evaluate("""()=>{
      const w = window.__ny.world();
      w.pos.x = 0; w.pos.z = -21.2; w.pos.yaw = 0; w.pos.pitch = -0.28;
    }""")
    page.wait_for_timeout(1600)
    tgt2 = page.evaluate("window.__ny.targeted()")
    print('targeted2', tgt2, flush=True)
    if tgt2 and page.locator('#igniteBtn').is_visible():
        page.tap('#igniteBtn')
        page.wait_for_timeout(500)
    st = page.evaluate("window.__ny.floor().map(o=>o.state)")
    print('states', st, flush=True)
    shot('row-burning')
    # 等燃放推进：至少一个烧完被移除
    page.wait_for_timeout(9000)
    fl = page.evaluate("window.__ny.floor()")
    print('floor after burn', fl, flush=True)
    assert len(fl) < 3

    # 三尺寸 UI
    page.evaluate("window.__ny.cmd('close')")
    for w, h, name in [(390, 844, '390'), (320, 568, '320'), (430, 932, '430')]:
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(700)
        shot('ui-' + name, 300)
        boxes = page.evaluate("""()=>{
          const r = id => { const b = document.getElementById(id)
            .getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; };
          return {pad: r('pad'), talk: r('talk'), action: r('action')};
        }""")
        assert boxes['pad'][0] + boxes['pad'][2] <= boxes['talk'][0] + 6, boxes
        assert boxes['talk'][0] + boxes['talk'][2] <= boxes['action'][0] + 6, boxes

    print('pageerrors', errors)
    assert not errors, errors
    b.close()
print('batch10 PASS')
