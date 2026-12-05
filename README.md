# spare a little.

**Spare a little. Make my day.**

一個簡單的個人 crypto 收款地址頁：選網路、掃 QR Code 或複製地址，再到自己的錢包或交易所轉帳。

使用 Next.js，提供英文／繁體中文切換、深淺色主題與手機版排版。首次進入首頁時，瀏覽器首選語言為繁中才使用繁中，其餘使用英文；之後記住語言選擇。

## 本機啟動

需要 Node.js 22+ 與 pnpm 10。

```sh
pnpm install
pnpm dev
```

開啟 [localhost:3000](http://localhost:3000)。收款地址已放在版本控制內的設定檔，不需要建立 `.env` 檔案。

## 只需這五項設定

編輯 [`src/config/site.ts`](src/config/site.ts)，與程式一起提交到 Git：

| 欄位                 | 用途                                   |
| -------------------- | -------------------------------------- |
| `name`               | 網站顯示名稱                           |
| `url`                | 正式網址，目前為 `https://weston.tips` |
| `recipients.evm`     | 公開 EVM 收款地址                      |
| `recipients.solana`  | 公開 Solana 收款地址                   |
| `recipients.bitcoin` | 公開 Bitcoin 主網收款地址              |

EVM 地址供 Base、Arbitrum One、OP Mainnet、Polygon PoS、Ethereum 共用；Solana 與 Bitcoin 各自使用自己的地址。Bitcoin 僅顯示 BTC 主網地址。沒有設定地址的生態不會顯示。網路名稱在 `src/lib/chains.ts`，不需要另外填啟用清單。

地址只經過本機基本格式檢查，頁面原樣顯示完整地址。QR Code 只包含地址，不指定幣種與金額；轉帳時在錢包或交易所選擇相同網路。

`url` 用於 canonical、sitemap 與網站 metadata；本機仍可從 `http://localhost:3000` 開啟，無需覆寫設定。英文與繁體中文文案統一放在 `messages/en.json`、`messages/zh-TW.json`。

## 部署

部署平台為 Vercel，正式網域 `weston.tips`，由你稍後自行設定。

1. 匯入專案，選擇 Next.js、Node.js 22，使用 `pnpm build` 建置。
2. 確認 `src/config/site.ts` 的名稱、正式網址與收款地址；不需要設定環境變數。
3. 部署並綁定網域。

之後修改設定檔、提交並推送 Git，再重新部署即可更新網站。

不需要 RPC、資料庫、WalletConnect Project ID、worker 或 Cron。網站沒有錢包連線、簽名、發送交易、餘額查詢、手續費估算或付款查核，也沒有自訂 API 路由。

## 瀏覽器資料

Cookie 只保存首次判斷或手動選擇的語言，local storage 只用來保存主題。選擇網路與複製提示僅存在當前頁面。網站不收集姓名、留言或交易紀錄；不會存取訪客的錢包。

## 檢查

```sh
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
pnpm build
```

瀏覽器測試讀取同一份公開設定，檢查雙語切換、各網路的地址與複製結果、QR Code 顯示和手機排版，不涉及鏈上操作。

[產品規格](docs/PRODUCT_SPEC.md)
