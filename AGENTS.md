# 项目约定

- 项目策划见《重返童年过大年.md》。目标是小红书离线 H5 小工具。
- 保持第一人称视角、温暖怀旧的北方春节氛围。
- 游戏货币为虚拟压岁钱。不要在未获授权时登录、上传或送审。
- 修改后运行 minitool-zip-builder 审计，并在创服平台模拟器及 Android、iOS 真机验证。
- 直接交付的脚本遵守 Chrome 61 基线，检测平台 API，禁止依赖外网。
- 不删除现有素材或用户修改。新的美术优先保留原稿。

## 试玩版维护

- 直接维护 dist 中的 HTML、CSS 和 JS。world.js 管理 Three.js 场景、投影和碰撞，game.js 管理操作和经济，fx.js 管理演出时间线与音效。保留素材及第三方许可。
- 先运行 npm ci，再运行 python scripts/build.py 生成 release/new-year-v1.zip 和 release/pages/。浏览器存档适配器 scripts/preview-store.js 只进网页版本。
- 运行 python3 -m http.server 3335 --bind 127.0.0.1 --directory release/pages 后，用 python tests/preview.py 检查核心流程，用 python tests/effects.py 检查粒子和手写。需要 Playwright 与 Chromium。
- 更新 GitHub Pages 时仅发布 release/pages/ 内容到 gh-pages 根目录。不要上传缓存、登录态、工具目录或源稿。
- grip.js 用独立透明 WebGL 层绘制手部和道具。修改握点后用 python tests/gear.py 检查点火、投掷和放置。

## 当前交互与验收

- 小院、村街、村口支持第一人称移动和转向。拜年和购物使用实时室内场景与对话面板，室内镜头固定。包装、年画和图标可以使用插画。
- 摔炮直接投掷。仙女棒由手带动，滑动时火花跟随棒尖。小蜜蜂、地老鼠、窜天猴可先放置，也可左手点火后投掷。大礼花先落地，再划火柴点引线。
- 修改手部动作时同时检查握点、引线、火柴和粒子坐标。检查竖屏下的穿模、按钮遮挡和道具脱手时机。WebGL 不可用时保留降级绘制。
- 两户红包每日各领一次。刷新后待拆红包和余额应保留，购买和燃放只扣一次。加特林击中柴火垛后检查虚拟压岁钱和当日限制。文字烟花支持输入、手写和免费回看。

## 仓库与验证

- GitHub 主分支为 `main`，保存源码、策划、原稿、构建脚本和测试。试玩地址为 https://zhiweihao2-superagent.github.io/happy-new-year/ 。主分支推送与 `gh-pages` 发布分别进行。
- 构建需要 Python 3、Node.js 及本地安装的 `.codex/skills/minitool-zip-builder/scripts/audit_artifact.mjs`。工具目录不随源码提交。只查看游戏时可以从仓库根目录运行 `python3 -m http.server 3000 --bind 127.0.0.1 --directory dist`，此模式不含网页存档适配器。
- 构建后使用上面的 3335 端口运行测试。除核心流程与特效外，运行 `python tests/actions.py` 检查摔炮与地面点火，运行 `python tests/gear.py` 检查手持道具，并查看生成的截图。自动化脚本无法判断握姿是否自然。
- 发布前核对 ZIP 根目录有 `index.html`、离线包不含 `preview-store.js`。记录实际运行过的测试。浏览器测试、创服模拟器、Android 和 iOS 真机需分别注明验证状态。

## 户外村民与近景
- 六位户外村民的造型与动作由 dist/models.js 生成。修改后用 npc-preview.html 逐位检查近景、拜年、炮响，再进游戏检查脚底、持物与遮挡。保留初版刘奶奶的年龄特征及双手捂耳动作。
- 构建脚本把图鉴导出到 release/pages/villagers.html，仅供网页预览。旧贴片保存在 art-source/legacy-billboards.json，无需打进游戏包。

## 手持与燃放预览
- dist/grip.js 的拇指遮挡层与手腕共享坐标，手持引线和加特林出口分别用 gear.tip、gear.muzzle 对齐。编辑手部时同时检查伸臂后袖口边缘。
- python tests/world_fx.py 以 60 Hz、20 Hz 时间步长模拟十二种燃放，检查特效有画面且正常结束。此项不代表真机性能测试。
- scripts/fireworks.html 为独立图鉴，构建到 release/pages/fireworks.html，使用简化投影，不读写游戏存档。

## 七组扩展玩法
- 新玩法范围和验收流程见 [agent.md](agent.md)。
