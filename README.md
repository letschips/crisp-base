# Crisp Base

> Notion-like database views for [Obsidian](https://obsidian.md) Bases — grid, board, calendar, timeline, relations and gallery, with an editable property inspector. Part of the Crisp plugin suite.

![Screenshot](assets/screenshot.png)

## 0.8.0

- 表格和看板支持只读本地 JSON。在 `.base` 的对应视图中用 `json.source` 指定库内 JSON 路径，可用 `json.group` 指定分组和筛选字段、`json.sort` 指定降序字段。数据为扁平对象数组，长 ID 用字符串保存。使用视图内的搜索和筛选；原生 Bases 的文件计数、筛选和排序不作用于 JSON 记录。
- 优化使用体验。

## 0.7.4

- 看板列计数和时间线日期的字号调到 11px，更易读。

## 0.7.3

- 修复表格保存后立刻再改同一格，偶尔提示「文件已变更」而写不进去。
- 表格中按 ⌘Z / Ctrl+Z 撤销上次表格编辑。
- 平均值和求和最多保留两位小数。

## 0.7.2

- 修复表格分组标题的关联汇总统计了本组笔记自己的属性，现在与关联列一致，汇总关联笔记。
- 编辑正文时有未保存的修改，按 Esc 或点击关闭会先确认，不再直接丢弃。
- 网站封面保存失败时，自动清理刚生成的图片和索引。

## 0.7.1

- 修复表格中清空本来没有的属性时，会在笔记里多写一个空属性。
- 批量网站封面跳过没有网址的笔记，不再计为失败。
- 表格选中单元格后直接打字即可开始编辑。

## 0.7.0

- 新增 Crisp Base 表格。可以直接编辑单元格、批量修改选区、撤销上次表格编辑，也可以汇总关联笔记的属性。
- 画廊卡片菜单新增网站封面。桌面端可在本地截取网页首屏，预览后保存为库内静态图片，也可以手动导入本地图片。点击卡片上的 ↗ 打开来源网页。
- 支持批量补齐或刷新封面，显示进度，可取消并重试失败项。默认跳过手动设置和来源未知的旧封面，网址变化时会提示。替换封面会保留旧图片。
- 自动截图会在隔离会话中访问目标网站，无需截图服务或 API key。需要登录、验证或出现遮挡的页面建议手动选图。手机端可查看已同步的封面。

## 0.6.3

- 更新多设备授权说明：同一授权下，共享同一库标识的设备共用一个名额；近 30 天内从第 6 台设备起只提醒，不会因此锁定授权。

## 0.6.2

- 修复日历和时间线处理无效日期时，笔记可能错排到下个月的问题。

## 0.6.1

- 优化使用体验。

## 0.6.0

- 新增：繁体中文界面（Obsidian 设为繁體中文时自动显示）。

## 0.5.2

- 优化：授权校验的内部改进。

## 0.5.1

- 优化：英文界面下，授权服务器返回的提示（如设备数已达上限）也显示英文。

## 0.5.0

- 新增：英文界面。Obsidian 设为中文以外的语言时，插件自动显示英文。

## 0.4.1

- 修复：Crisp Pulse 停用时继承不到它的授权码。

## 0.4.0

- 新增：库里已有其他 Crisp 插件激活过套装码时自动激活，不用再输入。
- 修复：粘贴激活码时自动去掉多余的空格、换行和前后文字。

## 0.3.1

- 修复：Base 里其他笔记变动导致视图刷新时，检查器正在编辑的字段会丢失焦点和未提交的文字；标签输入框里打了一半的文字会被当成标签写入。
- 修复：非 Markdown 文件（图片、.base 等）在检查器里显示了无法保存的属性字段，并把文件内容当正文渲染。
- 修复：分组属性是列表类型时，检查器把它当单选写回成字符串；现在用标签式编辑。
- 修复：其他设备通过 iCloud / Obsidian Sync 改了选项颜色后，本机下次保存会覆盖掉；现在会读入外部变更。

## 0.3.0

- 检查器按属性类型显示编辑控件：日期 / 日期时间选择器、数字、勾选、标签式列表（回车添加，候选来自当前 Base）。值与属性类型不符时只显示原文和提示，不会自动转换。
- 视图显示的属性即使笔记里还没有，也能在检查器里直接填写。
- 选项颜色：在列标题右键或检查器下拉里给选项选颜色，按属性名全库共用，看板、画廊、时间线、关联都会跟随。
- 看板每列底部新增「新建」；可在视图设置里指定新建模板（`board.template`），模板属性只补空值，正文写入新笔记。
- 检查器下方显示笔记正文的只读预览，可在右侧分栏打开。

## 0.2.3

- 空日历现在仍显示完整月视图，可直接点击日期创建第一篇带日期的笔记。
- 看板、日历、时间线、关联、画廊及属性检查器的主要界面和视图设置完成中文化。

## Features

- **Board** — Linear-style kanban. Group notes by any property (status, priority, assignee…), drag cards between columns, define column order and always-visible columns.
- **Calendar** — month view driven by any date property, create notes on a day with the date pre-filled.
- **Timeline** — Gantt-style bars from start/end date properties, lanes grouped by any property, today marker, zoom levels.
- **Relations** — aggregate wikilinks and backlinks between the notes in a base; follow relations from chip to chip.
- **Grid** — edit cells and selections, undo the last grid edit and summarize properties of linked notes. Configure `grid.links`, `grid.value` and `grid.template` in the view.
- **Gallery** — cover-image grid with property chips. Set `gallery.urlProperty` and `gallery.coverProperty` to the website and image fields. Desktop captures use an isolated local session and save static snapshots in `Crisp Base Covers/` under the default attachment folder or the folder set in `gallery.coverFolder`. Replacing a cover keeps the previous image.
- **Inspector** — every view shares a right-side property panel with typed editors (date, datetime, number, checkbox, list / tags, colored select) and a read-only body preview, writing back to note frontmatter.
- **Option colors** — pick a color per option value (right-click a column header, or from the inspector); colors are shared by property name across the vault.
- **Filters, sort, formulas and summaries** come from the native Bases toolbar — Crisp Base is a rendering layer on top of Bases.

## Requirements

- Obsidian **1.10.2+** (Bases API)
- A **Crisp Suite / Crisp Base activation code** — unactivated, views run in read-only mode with a banner.

## Install

### BRAT

Add `https://github.com/letschips/crisp-base` to BRAT (Beta Reviewers Auto-update Tester) and install as a beta plugin.

### Manual

Download the latest `crisp-base-<version>.zip` from Releases, extract `main.js`, `manifest.json` and `styles.css` into `<vault>/.obsidian/plugins/crisp-base/`, then enable the plugin.

## Usage

1. Activate the plugin in **Settings → Crisp Base**.
2. Open (or create) a `.base` file — Bases is a core plugin.
3. In the view menu, switch the layout to **Crisp Base Grid / Board / Calendar / Timeline / Relations / Gallery**.
4. Configure per-view options in the view settings (grouping property, date properties, column order, …).

### Writing a base file by hand

View options are stored as **flat dotted keys** directly under the view — never as a nested map. The view settings panel writes them this way, so a hand-authored base has to match:

```yaml
views:
  - type: crisp-base-board
    name: Board
    board.groupBy: note.status        # not `board:` followed by a `groupBy:` line
  - type: crisp-base-calendar
    name: Calendar
    calendar.dateProperty: note.due
```

Every option follows `<view>.<option>`: `board.groupBy`, `board.extraColumns`, `board.cardLimit`, `board.columnOrder`, `board.template`, `calendar.dateProperty`, `calendar.weekStart`, `timeline.startDate`, `timeline.endDate`, `timeline.groupBy`, `timeline.scale`, `relations.linkProperty`, `relations.groupBy`, `relations.showBacklinks`, `relations.onlyRelated`, `gallery.coverProperty`, `gallery.hideEmptyCover`. A nested map (`board:` → `groupBy:`) parses without an error, but the option is ignored and the view silently falls back to its automatic property detection.

## Known limitations

- Not a relational database: relations are wikilink aggregations (`metadataCache.resolvedLinks`); backlink scans are O(n²) for large bases.
- No virtualization yet — boards cap cards per column (default 200, “+N more” raises it).
- Drag & drop is desktop-only; mobile uses the card menu.

## License

Crisp Proprietary License © 2026 letschips. See [LICENSE](LICENSE).

## 多设备与授权名额 / Vault seats and devices

同一授权下，同一个库在多台设备上共用一个名额。请同步库标识后在新设备上联网验证。过去 30 天内，同一个库有 6 台或更多设备联网验证时只显示提醒，不会因此锁定授权。

库标识保存在库配置目录的 `crisp-vault-id.json`（默认目录为 `.obsidian`）。如果没有同步这个文件，不同设备可能被当作不同的库。无法读取或创建库标识时，兼容验证可能按旧的设备方式计数。请勿把授权码粘贴到公开反馈里。

Devices that share the same vault ID use one seat on the same license. Sync the vault ID before verifying on a new device. Six or more devices using that vault in the last 30 days trigger a warning, not a lock.

The vault ID lives in the vault configuration folder in `crisp-vault-id.json` (under `.obsidian` by default). If this file does not sync, devices may count as separate vaults. When a vault ID cannot be read or created, compatibility checks can still count by device. Never paste your license key into a public issue.
