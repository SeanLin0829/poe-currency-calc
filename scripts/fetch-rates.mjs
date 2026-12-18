// 在伺服器端（GitHub Actions）抓 poe.ninja，輸出同站的 rates.json，避開瀏覽器 CORS 限制。
import { mkdir, writeFile } from "node:fs/promises";

const UA = { "User-Agent": "poe-currency-calc (github.com/SeanLin0829/poe-currency-calc)" };
const getJson = async (url) => {
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
};
const q = encodeURIComponent;

// 聯盟清單取自官方交易網站公開 API；排除 Ruthless 變體
const leagueIds = async (path, realm) =>
  [...new Set((await getJson(`https://www.pathofexile.com/api/${path}/data/leagues`)).result
    .filter((l) => l.realm === realm && !/ruthless/i.test(l.id)).map((l) => l.id))];

async function poe1(league) {
  const { lines } = await getJson(`https://poe.ninja/poe1/api/economy/stash/current/currency/overview?league=${q(league)}&type=Currency`);
  const c = (id) => lines.find((x) => x.detailsId === id)?.chaosEquivalent;
  const ex = c("exalted-orb"); // 新聯盟初期可能還沒有崇高石資料，就不提供 ex
  return { div: c("divine-orb"), ...(ex && { ex }) }; // 皆以 Chaos 計價
}

async function poe2(league) {
  const { core } = await getJson(`https://poe.ninja/poe2/api/economy/exchange/current/overview?league=${q(league)}&type=Currency`);
  // rates = 每 1 個 primary 通貨可換多少該通貨；primary 本身為 1
  const per = { ...core.rates, [core.primary]: 1 };
  if (!(per.divine && per.exalted && per.chaos)) throw new Error("缺少 divine/exalted/chaos 其中之一");
  return { div: per.exalted / per.divine, chaos: per.exalted / per.chaos }; // 皆以 Exalted 計價
}

async function collect(ids, fn) {
  const out = {};
  for (const id of ids) {
    try {
      const v = await fn(id);
      if (v.div > 0 && Object.values(v).every((n) => Number.isFinite(n) && n > 0)) out[id] = v;
      else console.warn(`略過 ${id}：數值不完整`);
    } catch (e) { console.warn(`略過 ${id}：${e.message}`); }
  }
  return out;
}

const data = {
  updated: new Date().toISOString(),
  poe1: await collect(await leagueIds("trade", "pc"), poe1),
  poe2: await collect(await leagueIds("trade2", "poe2"), poe2),
};
if (!Object.keys(data.poe1).length && !Object.keys(data.poe2).length) throw new Error("沒有抓到任何匯率");
await mkdir("dist", { recursive: true });
await writeFile("dist/rates.json", JSON.stringify(data, null, 1));
console.log(JSON.stringify(data));

