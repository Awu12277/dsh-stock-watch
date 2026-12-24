/**
 * dsh-stock-watch — Host 端冒烟测试
 *
 * 不启动 dsh web，用 stub 的 ctx.webServer 捕获 /dsh-stock-watch/* 路由，
 * 直接调用 4 个接口验证：注册、腾讯数据拉取、解析、触发标记。
 *
 * 用法：
 *   node scripts/smoke.mjs
 */
import { pathToFileURL } from "node:url";

const entryUrl = process.argv[2]
  ? pathToFileURL(process.argv[2]).href
  : new URL("../index.js", import.meta.url).href;
const { apply } = await import(entryUrl);

const routes = {};
const ctx = {
  effect: (fn) => fn(),
  webServer: { register: (route) => { routes[route.path] = route.handler; return () => {}; } },
};
apply(ctx);
console.log("registered routes:", Object.keys(routes).join(", "));

function call(path, query) {
  return new Promise((resolve) => {
    let status = 0;
    const res = {
      writeHead: (s) => { status = s; },
      end: (body) => resolve({ status, body: typeof body === "string" ? body : JSON.stringify(body) }),
    };
    routes[path]({ url: path + (query ? "?" + query : "") }, res);
  });
}

const groups = JSON.stringify([
  { name: "调试组", symbols: [{ code: "sh000001" }, { code: "sh601899" }, { code: "sz000001", buyPrice: 11, sellPrice: 12 }] },
]);

const q = await call("/dsh-stock-watch/quotes", "group=0&minutes=1&groups=" + encodeURIComponent(groups));
const qj = JSON.parse(q.body);
console.log("\n[QUOTES] status=" + q.status + " live=" + qj.live + " groups=" + JSON.stringify(qj.groups));
for (const r of qj.rows) {
  console.log("  row:", r.code, r.name, "price=" + r.price, "chg=" + r.changePercent + "%",
    "minutes=" + (r.minutes ? r.minutes.length : 0), "trigger=" + r.trigger,
    "buy=" + r.buyPrice, "sell=" + r.sellPrice);
}

const k = await call("/dsh-stock-watch/kline", "code=sh601899&period=day&refPrice=33");
const kj = JSON.parse(k.body);
console.log("\n[KLINE] status=" + k.status + " error=" + kj.error + " candles=" + (kj.candles ? kj.candles.length : 0));
if (kj.candles && kj.candles.length) console.log("  last:", JSON.stringify(kj.candles[kj.candles.length - 1]));

const m = await call("/dsh-stock-watch/minute", "code=sh000001");
const mj = JSON.parse(m.body);
console.log("\n[MINUTE] status=" + m.status + " error=" + mj.error + " points=" + (mj.points ? mj.points.length : 0) + " prevClose=" + mj.prevClose);
if (mj.points && mj.points.length) {
  console.log("  first:", JSON.stringify(mj.points[0]), "last:", JSON.stringify(mj.points[mj.points.length - 1]));
}

const c = await call("/dsh-stock-watch/config", "");
const cj = JSON.parse(c.body);
console.log("\n[CONFIG] status=" + c.status + " source=" + cj.source + " groups=" + (cj.groups ? cj.groups.length : 0) + " path=" + cj.path);

for (const q of ["平安", "000001", "茅台", "zzzz"]) {
  const s = await call("/dsh-stock-watch/stocks", "q=" + encodeURIComponent(q));
  const sj = JSON.parse(s.body);
  console.log("\n[STOCKS q=" + q + "] status=" + s.status + " total=" + sj.total + " sample=" + JSON.stringify(sj.rows.slice(0, 3)));
}

// 港股：本地池搜索 + 行情 + K 线（与 A 股同源接口）
const hks = await call("/dsh-stock-watch/stocks", "q=" + encodeURIComponent("小米"));
const hksj = JSON.parse(hks.body);
console.log("\n[HK STOCKS q=小米] total=" + hksj.total + " sample=" + JSON.stringify(hksj.rows.slice(0, 3)));
const xm = hksj.rows.find((r) => r.code === "hk01810");
console.log("[HK STOCKS] 找到 hk01810:", !!xm, xm ? xm.name : "");

const hkg = JSON.stringify([{ name: "港", symbols: [{ code: "hk01810" }] }]);
const hkq = JSON.parse((await call("/dsh-stock-watch/quotes", "group=0&minutes=0&groups=" + encodeURIComponent(hkg))).body);
const hkRow = hkq.rows && hkq.rows[0];
console.log("[HK QUOTES] live=" + (hkRow && hkRow.live) + " name=" + (hkRow && hkRow.name) + " price=" + (hkRow && hkRow.price) + " chg=" + (hkRow && hkRow.changePercent) + "%");

const hkk = JSON.parse((await call("/dsh-stock-watch/kline", "code=hk01810&period=day")).body);
console.log("[HK KLINE] candles=" + (hkk.candles ? hkk.candles.length : 0) + " error=" + hkk.error + " last=" + JSON.stringify(hkk.candles && hkk.candles[hkk.candles.length - 1]));

// ETF（场内基金）：本地池搜索 + 行情 + K 线（与 A 股同源接口）
const etfs = await call("/dsh-stock-watch/stocks", "q=" + encodeURIComponent("510300"));
const etfsj = JSON.parse(etfs.body);
console.log("\n[ETF STOCKS q=510300] total=" + etfsj.total + " sample=" + JSON.stringify(etfsj.rows.slice(0, 3)));
const etf510 = etfsj.rows.find((r) => r.code === "sh510300");
console.log("[ETF STOCKS] 找到 sh510300:", !!etf510, etf510 ? etf510.name : "");

const etfg = JSON.stringify([{ name: "基金", symbols: [{ code: "sh510300" }] }]);
const etfq = JSON.parse((await call("/dsh-stock-watch/quotes", "group=0&minutes=0&groups=" + encodeURIComponent(etfg))).body);
const etfRow = etfq.rows && etfq.rows[0];
console.log("[ETF QUOTES] live=" + (etfRow && etfRow.live) + " name=" + (etfRow && etfRow.name) + " price=" + (etfRow && etfRow.price) + " chg=" + (etfRow && etfRow.changePercent) + "%");

const etfk = JSON.parse((await call("/dsh-stock-watch/kline", "code=sh510300&period=day")).body);
console.log("[ETF KLINE] candles=" + (etfk.candles ? etfk.candles.length : 0) + " error=" + etfk.error + " last=" + JSON.stringify(etfk.candles && etfk.candles[etfk.candles.length - 1]));

// 美股（东方财富）：搜索 + 行情（含迷你走势）+ 日/周/月 K 线 + 分时 + 非法代码兜底
for (const uq of ["AAPL", "苹果"]) {
  const us = JSON.parse((await call("/dsh-stock-watch/stocks", "q=" + encodeURIComponent(uq))).body);
  const found = us.rows.find((r) => r.code === "usAAPL");
  console.log("\n[US STOCKS q=" + uq + "] total=" + us.total + " 找到 usAAPL:", !!found, found ? found.name : "");
}
const usg = JSON.stringify([{ name: "美股", symbols: [{ code: "usAAPL" }, { code: "usNVDA" }] }]);
const usq = JSON.parse((await call("/dsh-stock-watch/quotes", "group=0&minutes=1&groups=" + encodeURIComponent(usg))).body);
console.log("[US QUOTES] live=" + usq.live + " rows=" + (usq.rows ? usq.rows.length : 0));
for (const r of usq.rows || []) {
  console.log("  row:", r.code, r.name, "live=" + r.live, "price=" + r.price, "chg=" + r.changePercent + "%", "minutes=" + (r.minutes ? r.minutes.length : 0));
}
for (const period of ["day", "week", "month"]) {
  const usk = JSON.parse((await call("/dsh-stock-watch/kline", "code=usAAPL&period=" + period)).body);
  console.log("[US KLINE " + period + "] candles=" + (usk.candles ? usk.candles.length : 0) + " error=" + usk.error);
}
const usm = JSON.parse((await call("/dsh-stock-watch/minute", "code=usAAPL")).body);
console.log("[US MINUTE] points=" + (usm.points ? usm.points.length : 0) + " prevClose=" + usm.prevClose + " error=" + usm.error);
const usBad = JSON.parse((await call("/dsh-stock-watch/kline", "code=usZZZZQQ&period=day")).body);
console.log("[US BAD TICKER] candles=" + (usBad.candles ? usBad.candles.length : 0) + " error=" + usBad.error);

// 加密货币（OKX 现货）：搜索 + 行情（含迷你走势）+ 日/周/月 K 线 + 分时
for (const cq of ["btc", "比特币"]) {
  const cs = JSON.parse((await call("/dsh-stock-watch/stocks", "q=" + encodeURIComponent(cq))).body);
  const found = cs.rows.find((r) => r.code === "cr:BTC-USDT");
  console.log("\n[CRYPTO STOCKS q=" + cq + "] total=" + cs.total + " 找到 cr:BTC-USDT:", !!found, found ? found.name : "");
}
const cg = JSON.stringify([{
  name: "加密货币",
  symbols: [
    { code: "cr:BTC-USDT", name: "比特币 BTC" },
    { code: "cr:ETH-USDT", name: "以太坊 ETH" },
  ],
}]);
const crq = JSON.parse((await call("/dsh-stock-watch/quotes", "group=0&minutes=1&groups=" + encodeURIComponent(cg))).body);
console.log("[CRYPTO QUOTES] live=" + crq.live + " rows=" + (crq.rows ? crq.rows.length : 0));
for (const r of crq.rows || []) {
  console.log("  row:", r.code, r.name, "live=" + r.live, "price=" + r.price, "chg=" + (r.changePercent !== undefined ? r.changePercent.toFixed(2) : "") + "%", "minutes=" + (r.minutes ? r.minutes.length : 0));
}
for (const period of ["day", "week", "month"]) {
  const crk = JSON.parse((await call("/dsh-stock-watch/kline", "code=cr:BTC-USDT&period=" + period)).body);
  console.log("[CRYPTO KLINE " + period + "] candles=" + (crk.candles ? crk.candles.length : 0) + " error=" + crk.error);
}
const crm = JSON.parse((await call("/dsh-stock-watch/minute", "code=cr:BTC-USDT")).body);
console.log("[CRYPTO MINUTE] points=" + (crm.points ? crm.points.length : 0) + " prevClose=" + crm.prevClose + " error=" + crm.error);
