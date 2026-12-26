# 项目约定

- 项目策划见《重返童年过大年.md》。目标是小红书离线 H5 小工具。
- 保持第一人称视角、温暖怀旧的北方春节氛围。
- 游戏货币为虚拟压岁钱。不要在未获授权时登录、上传或送审。
- 修改后运行 minitool-zip-builder 审计，并在创服平台模拟器及 Android、iOS 真机验证。
- 直接交付的脚本遵守 Chrome 61 基线，检测平台 API，禁止依赖外网。
- 不删除现有素材或用户修改。新的美术优先保留原稿。

## 试玩版维护

- 直接维护 dist 中的 HTML、CSS 和 JS。world.js 管理 Three.js 场景、投影和碰撞，game.js 管理操作和经济，fx.js 管理演出时间线与音效。保留素材及第三方许可。
- 运行 python scripts/build.py 生成 release/new-year-v1.zip 和 release/pages/。浏览器存档适配器 scripts/preview-store.js 只进网页版本。
- 运行 python3 -m http.server 3335 --bind 127.0.0.1 --directory release/pages 后，用 python tests/preview.py 检查核心流程，用 python tests/effects.py 检查粒子和手写。需要 Playwright 与 Chromium。
- 更新 GitHub Pages 时仅发布 release/pages/ 内容到 gh-pages 根目录。不要上传缓存、登录态、工具目录或源稿。
- grip.js 用独立透明 WebGL 层绘制手部和道具。修改握点后用 python tests/gear.py 检查点火、投掷和放置。
