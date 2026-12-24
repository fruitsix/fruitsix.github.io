# 自己的連線伺服器

把同一個房間的訊息互相轉送，不儲存任何內容。跑在 Cloudflare Workers。目前還沒有部署，遊戲仍使用公用服務。

1. 申請 Cloudflare 帳號，在這個資料夾執行 `npm install`、`npx wrangler login`、`npm run deploy`
2. 把得到的網址（`https://…workers.dev`）改成 `wss://…workers.dev`，填進 `index.html` 的 `RELAY`
3. 兩支手機都要更新到同一版，才連得到彼此

測試：`npm test`
