# PoE 通貨匯率換算工具

純前端單頁工具，換算 Path of Exile 1 / 2 的通貨價值，並比較收 Divine、Exalted、Chaos 換回 Divine 後的實際損耗。

## 運作方式

- 瀏覽器無法直接呼叫 poe.ninja（對方沒開放 CORS），所以 GitHub Actions 每小時在伺服器端執行 `scripts/fetch-rates.mjs`，把 PoE1／PoE2 匯率存成同站的 `rates.json`，再連同 `index.html` 部署到 GitHub Pages。
- 網頁按「自動抓取匯率」即讀取 `rates.json`。poe.ninja 只有中間價，買賣價差預設為 0，請依實際市場手動微調。
- 也可以完全手動輸入匯率；設定存在瀏覽器 `localStorage`。

## 本機使用

直接雙擊 `index.html` 可手動輸入匯率；自動抓取需要透過部署網址（或本機靜態伺服器，先跑 `node scripts/fetch-rates.mjs`，再把 `index.html` 複製到 `dist/` 後開啟）。

## 部署

推送到 `main` 即自動部署；也可在 Actions 頁手動執行 workflow。需在 repo 設定 Pages 來源為 GitHub Actions。
