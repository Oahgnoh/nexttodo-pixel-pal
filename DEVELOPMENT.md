# 口袋小屋 · 开发说明 / Development

面向开发与维护。面向用户的说明在 [README.md](README.md) 与 [README.en.md](README.en.md)。

## 安装（给测试包用）

1. 在 NextTodo 的「设置 → 插件 → 添加插件 → 从文件安装」里选 `dist/plugin.zip`。
2. 或者在「添加插件」里贴本仓库地址，安装 GitHub Release 中的版本。

## 开发

须安装 Node.js 22.12 或更新版本。

| 命令 | 做什么 |
|---|---|
| `npm run dev` | 改了文件就重新打包，为 NextTodo 开发者模式提供页面 |
| `npm run build` | 检查类型、属性标签与构建，打出 `dist/plugin.zip` |
| `npm run check` | 检查插件包；加 `-- --strict` 时不合开发规范也算不过 |
| `npm run check:swipe` | 构建后在 Chromium 模拟手机页面，检查右滑开关和旧版兼容。首次运行前执行 `npx playwright-core install chromium`，或把 `CHROMIUM_PATH` 指向已有浏览器。 |

原创伙伴的属性标签统一为**单个汉字**，由 `scripts/check-species-tags.mjs` 在构建与检查前自动校验。核心数值与存档规则在 `src/core.ts`；内嵌像素帧及布景在 `src/*sprites.ts`、`src/*backdrop.ts`。

### 四课下班路（v2.56.1）

`src/chainsaw-street/stills.png` 是六张 160×100 的原画。`layers.png` 是不透明 RGB 数据图，不可调色、量化或缩放。前六段各 119 行：前 100 行记录移动物下方露出的原色（黑色复用静景），接下来的 19 行含电车、调色板和纸片姿态；最后 100 行的红通道是六时段共享的逐像素遮挡标记。位定义见 `src/chainsaw-motion.ts`。仅在启用动态效果且进入该世界后读取图层，按 50 ms 时钟从底图重绘，不能读取画布时使用静景。

`node scripts/check-chainsaw-motion.mjs` 对比 v2.56.0 六时段的无损基准。每个摘要按 0–199 帧顺序串联 160×100 RGBA 字节；旧版参考帧由对应静景叠加旧 WebP 图集中 10 列 × 20 行的透明帧还原。不要用待测的新渲染器刷新基准。

### 插件卡片（v2.29.0）

- 类型定义在 `node_modules/@nexttodo/plugin/types/api/types/Card.d.ts`；手写卡片在 `src/cards.ts`，卡片像素图在 `src/card-sprites.ts`，样式在根目录 `cards.css`（由 `plugin.json` 的 `cards.css` 字段引用，≤ 8 KB，只能出现宿主允许的选择器与属性，不写 `:host`、不引外链）。
- 发布的名字是 `pet` 和 `archive`；卡片标题是「名字 · 世界名」与「成长图鉴」，长度上限分别是 20、200、12、4 KB。数据全部来自 `readSnapshot`，不新增存档键、不改数值。
- `scheduleCards()` 会去抖 300ms，先 `nt.cards.list()` 比较，只有内容变化才写，避免写限额和 data 事件回环。可见页面（`main.ts`、`panel-next.ts`、`panel-tray.ts`）与 `background.ts` 都会调用它；任务事件、`changed`、`context`、定时器都会触发更新。
- 宿主里每个页面是 sandbox iframe（opaque origin），各页面不能直接互通，所以靠「每次写完自己比较」与 background 的定时检查同步。
- SDK 的 `build` 会按 `plugin.json` 清单自动把 `cards.css` 拷进包，并生成 `dist/plugin.zip`；`npm run dev` 也不需要额外的打包脚本。
- README 只面向用户（`## 怎么用`、`## 设置`、`## 权限`、`## 常见问题`）；严格检查不允许 README 出现开发/安装/素材许可等给开发者看的二级标题和 `npm` 等命令，所以它们移到了本文件。两份 README 的版本记录要同步维护。

### 存档布局（v2.39.4）

- `state/v1` 自带照料账本：`rev`（每次写 +1）、`care: { day, counts, total }`、`lastOpId` / `lastOp`（同一照料重试时重放原结果，不再写第二次）。喂食、玩耍、清洁只写一次 `state/v1`，数值、冷却、当日次数和经验在同一次 `set` 里落地；`readSnapshot` 不再遍历 `care/*`。
- 写前会重读 `state/v1` 比对 `rev`，不一致就按最新状态重算或如实拒绝（例如已经用掉次数）；这不是宿主的 CAS，只能收窄并发窗口。`care/YYYY-MM-DD` 只做旧存档读取，`settleOnOpen` / `performCare` 迁入账本后尽力删除旧键。
- `scripts/check-storage-safety.mjs` 覆盖故障注入、旧档迁移、opId 重放与写前冲突，改照料或存档逻辑时先跑它。

## 素材与许可

- 插件代码：MIT 许可。
- 「最初的小屋」「雨灯町」「晾云坡」「回音屿」「柚汤谷」五个原创世界的伙伴形象与布景为本项目原创，随项目以 MIT 许可提供。
- 第三方世界包（宝可世界、洛克世界）的角色图像版权归对应权利人；本项目仅做裁切、逐格还原、去除背景、描边与画框统一等技术加工，不构成授权或权利主张。
- 本项目为非商业、粉丝自用的开源作品。若权利人希望移除相关素材，请通过 [GitHub Issue](https://github.com/Oahgnoh/nexttodo-pixel-pal/issues) 联系，我们会在 48 小时内处理。

## Development notes (English)

Requires Node.js 22.12 or newer. `npm run build` runs the type check, the single-character species-tag check and `nexttodo-plugin build`; the builder includes the manifest's `cards.css` and writes `dist/plugin.zip`. `npm run check -- --strict` must report that the package can be installed without rule findings. User-facing READMEs keep only usage, settings, permissions and FAQ; development, install and asset-licence notes live here.

The SDK is 1.13.0, but the minimum API stays at 1.7. The main page calls `nt.ui.sidebarSwipe` only when available. After building, run `npm run check:swipe` with a mock host in Chromium (`npx playwright-core install chromium` or set `CHROMIUM_PATH`). The native drawer gesture itself needs a phone running NextTodo.

### Plugin cards

`src/cards.ts` publishes `pet` and `archive` through `nt.cards`: the pal card carries a sanitised HTML layout with the current form's sprite (24/28/32px frames, rendered at 56px) plus `title`, `value`, `text` and `progress` fallbacks used by text-only views; the archive card is a standard card. All values come from `readSnapshot`; no save keys, growth numbers, backdrops or pages changed. Writes are debounced, compared against `nt.cards.list()` and sent only when something differs. Visible frames (home, Up next, tray) and the background schedule updates on data, task events, `changed`, context changes and a one-minute tick.

### Save layout (v2.39.4)

`state/v1` now carries the care ledger (`care: { day, counts, total }`), a write counter (`rev`) and the last care operation for idempotent retries. One feed, play or clean is one `state/v1` set holding stats, cooldown, daily counts and the lifetime total; a pre-write re-read of `rev` makes a racing writer recalculate from the newer state or refuse honestly. `care/YYYY-MM-DD` is read-only legacy data that is migrated and pruned on the next settle or care action. `scripts/check-storage-safety.mjs` exercises fault injection, migration, replay and write conflicts.
