<h1 align="center">dsh-stock-watch</h1>
<p align="center">
  <a href="https://dsh.directory/plugins/awu12277/dsh-stock-watch"><img src="https://dsh.directory/badges/listed.svg" alt="Awesome DSH Plugin"></a>
  <a href="https://awesome-dsh-plugin.com"><img src="https://awesome-dsh-plugin.com/badge.svg" alt="Awesome DSH Plugin"></a>
  <a href="https://www.npmjs.com/package/dsh-stock-watch"><img src="https://img.shields.io/npm/v/dsh-stock-watch?style=flat-square&color=00ff41&labelColor=050607" alt="npm version"></a>
  <a href="https://github.com/Awu12277/dsh-stock-watch"><img src="https://img.shields.io/github/stars/Awu12277/dsh-stock-watch?style=flat-square&color=00ff41&labelColor=050607" alt="GitHub stars"></a>
  <img src="https://img.shields.io/badge/license-MIT-ff1493?style=flat-square&labelColor=050607" alt="MIT">
</p>




A 股 / ETF / 港股 / 美股 / 加密货币实时行情**盯盘插件**：在 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）Web 界面的**右上角**显示一个可折叠弹窗，实时监控自选行情、切换分组、查看分时与 K 线、设置买卖目标价。

A 股 / ETF / 港股数据源与原终端 CLI 项目 [stocking](https://github.com/Awu12277/stocking) 同源（腾讯财经），美股走东方财富，加密货币走 OKX 现货公开接口，配色沿用 A 股红涨绿跌惯例。

## 安装

已发布到 npm，一条命令安装到你的 web profile：

```bash
dsh plugin --profile web add dsh-stock-watch
```

- 本地开发安装：`dsh plugin --profile web add file:D:\projects\github\dsh-stock-watch`
- 或直接通过 git：`dsh plugin --profile web add github:Awu12277/dsh-stock-watch`
- 安装后**重启 `dsh web` 生效**；卸载：`dsh plugin --profile web remove dsh-stock-watch`

安装完成后，刷新页面，右上角出现「📈 自选股」药丸。

## 截图

| 折叠药丸（右上角实时涨跌家数） | 暗色列表（分组 + 分时迷你折线 + 目标价触发） |
|---|---|
| ![pill](screenshots/pill.png) | ![list-dark](screenshots/list-dark.png) |

| 暗色·分时（价格线 / 均价线 / 昨收基准） | 暗色·日 K（TradingView Lightweight Charts） |
|---|---|
| ![minute](screenshots/detail-minute-dark.png) | ![kline](screenshots/detail-kline-dark.png) |

| 浅色主题 |
|---|
| ![light](screenshots/light.png) |

## 功能特性

- **右上角可折叠弹窗**：折叠时显示自选股实时涨跌家数药丸；展开为完整列表，点击任意行进入详情
- **胶囊可拖动**：按住「📈 自选股」药丸可拖到屏幕任意位置，面板随之跟随（右边缘对齐）；展开后按住面板头部也可拖动；位置持久化到 localStorage。**拖到屏幕四边自动吸附**，贴边后胶囊变为**半球**（屏幕边缘显示涨/跌家数，如 `3↑0↓`），点击仍可展开面板
- **多分组自选股**：分组 tab 切换（分组名 + 股票数），配置存浏览器 `localStorage`（首次自动从 `~/.stocking/settings.json` 迁移）
- **A 股 + 港股 + ETF + 美股 + 加密货币五市场**：添加搜索支持 **A 股（本地全 A 池 5549 只）、港股（本地池 2791 只 + 腾讯 smartbox 补充正股）、ETF（本地池 1650 只场内基金，含沪深300ETF、恒生科技ETF、货币ETF、黄金ETF 等）、美股（腾讯 smartbox 搜索正股与 ETF，行情/分时/K 线走东方财富）、加密货币（OKX 现货 USDT 交易对 + 常见币种中文名）**；搜索「小米」「01810」→ 港股 `hk01810`；搜索「510300」「沪深300ETF」→ 沪市 ETF；搜索「AAPL」「苹果」→ 美股 `usAAPL`；搜索「btc」「比特币」→ 加密货币 `cr:BTC-USDT`；代码显示自动剥离市场前缀
- **实时行情列表**：名称 / 代码、现价、涨跌幅、分时迷你折线、目标价触发标记（买入 / 卖出 / 等待 / -），每 10s 自动刷新（带倒计时）
- **价格变动闪烁**：列表行数据刷新时，若当前价格 ≠ 上次价格，自动红/绿闪烁（涨→红、跌→绿）：**先亮 0.5s 满色、再约 0.5s 渐隐消失**（1s 总时长）；背景通过 `::before` 伪元素独立做 opacity 动画，**文字层全程保持不透明**，仅背景色淡出
- **分时视图**：全天分钟价格线（红涨绿跌）+ 黄色均价线（VWAP）+ 昨收虚线基准，时间轴按 **A 股交易时段（北京时间 09:30–11:30 / 13:00–15:00）** 标注，午间休市留白
- **K 线视图**：日 K / 周 K / 月 K 前复权蜡烛图 + 成交量柱 + **MA 均线（MA5 白 / MA10 黄 / MA20 紫 / MA60 绿，A 股配色，右上角可自定义隐藏/显示，配置存 localStorage）**，支持 **`+ / − / 重置` 按钮缩放 K 线**（位于 MA 均线配置左侧），基于 [TradingView Lightweight Charts](https://tradingview.github.io/lightweight-charts/docs)（CDN 懒加载，失败自动降级为自绘 SVG）
- **目标价可编辑**：详情页点击「买入目标 / 卖出目标」进入输入框（数字 + 两位小数、留空清除、回车确认 / Esc 取消），即时重算触发标记并持久化
- **一键投资研究报告**：详情页「📈 投资研究报告」按钮——**新建一个 DSH 对话**并发送简短消息 `分析{公司名}（代码）`，由会话中的 agent 自动使用 `investment-research` 完成投资研究、`frontend-design` 生成介绍网站（技能指令由 host 端条件式系统提示注入，仅对「分析某家上市公司」类请求生效）；按钮带防抖（进行中禁用，防连点重复建会话）
- **胶囊悬浮扇形菜单**：鼠标移到胶囊（含贴边吸附态）触发 **GSAP 扇形动画**，展开 **📊 行情分析 / 📅 每日复盘 / 🚀 涨停分析** 三个选项（方向按胶囊位置自动选择象限、不越出屏幕；鼠标在扇形区域内不收起，移出才收回）。点击选项同样**新开一个 DSH 对话**并发送简短关键词（如 `每日复盘`），完整提示词（A股短线复盘框架 / 行情分析 4 项 / 涨停分析 4 项）由 host 端条件式系统提示**注入**、不暴露在消息里；「每日复盘」仅在 **15:00–次日 9:00** 可点击，交易时段置灰并提示"还未收盘"；拖动/吸附后扇形自动归位重开
- **安装时自动注入技能**：插件首次启动时把自带的 `investment-research`、`frontend-design` 两个技能复制到用户技能目录 `~/.agents/skills/`（已存在则跳过、不覆盖用户版本；`DSH_STOCK_WATCH_NO_SKILLS=1` 可禁用，`DSH_STOCK_WATCH_SKILLS_DIR` 可改目标目录）
- **暗色 / 浅色主题**：CSS 变量两套配色，默认暗色，☀️/🌙 一键切换（图表配色联动）

## 架构

```
┌─────────────── Web 浏览器 ───────────────┐
│  client.js（客户端插件模块）              │
│  · shell.overlay 槽位 → 右上角弹窗        │
│  · React + Lightweight Charts + SVG 降级  │
│  · 配置存 localStorage（stocking.config.v1）│
│          │ fetch（同源 /dsh-stock-watch/*）│
└──────────┼────────────────────────────────┘
           ▼
┌─────────────── DSH Host（index.js）───────┐
│  cordis 插件：webServer 注册 5 个路由      │
│  · /config   读取 ~/.stocking/settings.json│
│  · /stocks   A/ETF/港股池 + smartbox（美股/港股/ETF）+ OKX 加密货币│
│  · /quotes   实时行情（A/ETF/港股腾讯 · 美股东方财富 · 加密 OKX）│
│  · /kline    日/周/月 K 线（分市场分流）                         │
│  · /minute   分时详情（A/ETF/港/美股当日分时 · 加密近 24h）      │
└───────────────────────────────────────────┘
```

### 数据源

- **A 股 / ETF / 港股（腾讯财经）**
  - 行情快照 + 分时：`https://proxy.finance.qq.com/ifzqgtimg/appstock/app/minute/query?code={code}&r=0.1`（回退 `https://web.ifzq.gtimg.cn/appstock/app/minute/query?code={code}&r=0.1`）
  - 日/周/月 K 线：`https://web.ifzq.gtimg.cn/appstock/app/fqkline/get?param={code},{period},,,{count},qfq`
- **美股（东方财富，`us<代码>`）**
  - 搜索：复用腾讯 smartbox（`GP` / `ETF`），用交易所后缀直接映射 secid（`105`=NASDAQ、`106`=NYSE、`107`=AMEX），无后缀时依次探测并缓存
  - 快照：`https://push2.eastmoney.com/api/qt/stock/get`
  - 分时：`https://push2his.eastmoney.com/api/qt/stock/trends2/get?ndays=1`
  - 日/周/月 K 线：`https://push2his.eastmoney.com/api/qt/stock/kline/get`（`klt=101/102/103`，`fqt=1` 前复权）
- **加密货币（OKX 现货，`cr:<BASE>-USDT`，无需 API Key）**
  - 快照 / 迷你走势：`/api/v5/market/ticker`、`/api/v5/market/candles?bar=5m&limit=48`
  - 分时（近 24h）：`/api/v5/market/candles?bar=5m&limit=288`
  - 日/周/月 K 线：`/api/v5/market/candles?bar=1D|1W|1M`
  - 搜索：本地 `COMMON_COINS` 中文名表 + `/api/v5/public/instruments?instType=SPOT`（30 分钟内存缓存）

A 股 / ETF / 港股解析逻辑（字段索引、K 线 `[date, open, close, high, low, volume]` 列序、昨收由 `现价/(1+涨跌幅%)` 反推）与 [stocking 的 market.ts](https://github.com/Awu12277/stocking/blob/main/src/market.ts) 保持一致。Host 端使用 Node 原生 `fetch` 直连（部署即使未挂载 web fetch provider 或沙箱封锁网络，本插件也不受影响）。

## 目录结构

```
dsh-stock-watch/
├── index.js           # node 端 cordis 插件（webServer 路由 + 技能注入 + 系统提示指令）
├── usstock.js         # 美股行情 Provider（东方财富：快照 / 分时 / K 线）
├── crypto.js          # 加密货币行情 Provider（OKX 现货：快照 / 分时 / K 线 / 搜索）
├── client.js          # 浏览器端客户端模块（__ModuleLoader__ + shell.overlay 槽位）
├── cordis.patch.yml   # 组合补丁：插入 host 插件行（dsh.bundle.patch）
├── package.json       # dsh.bundle + dsh.client 声明
├── data/              # 股票池：全 A 股 a_stocks.json（5549 只）+ 港股 hk_stocks.json（2791 只）+ ETF etf_stocks.json（1650 只）
├── skills/            # 随包技能（investment-research / frontend-design，启动时注入用户技能目录）
├── scripts/           # 本地测试脚本（smoke / probe / skills 注入验证）
├── screenshots/       # 运行截图
└── README.md
```

`dsh plugin add` 即 profile 目录内的 `pnpm add`：安装后按 package.json 的 `dsh.bundle.patch` 自动并入 profile 层栈，`dsh.client` 声明自动挂载浏览器端模块。

## 交互说明

| 状态 | 操作 |
|---|---|
| 药丸 | 点击展开 · 按住拖动（拖到屏幕边缘自动吸附为半球，显示涨/跌家数）· 悬停弹出扇形菜单（行情分析/每日复盘/涨停分析，新开对话执行） |
| 列表 | 分组 tab 切换 · 点击行进详情 · ⟳ 手动刷新 · — 折叠 · ☀️/🌙 切主题 |
| 详情 | ← 返回 · 分时 / 日K / 周K / 月K 切换 · 📈 投资研究报告（新建对话一键分析）· 点击买入/卖出目标编辑 · K线 `+`/`−`/`重置` 缩放 |

## 配置与持久化

- 自选股配置（分组、代码、买卖目标价）存浏览器 `localStorage`（key：`stocking.config.v1`）
- 首次打开自动从 `~/.stocking/settings.json` 一次性迁移（失败则用默认分组），之后 localStorage 为唯一数据源
- 重置：`localStorage.removeItem('stocking.config.v1')` 后刷新页面

## License

MIT
