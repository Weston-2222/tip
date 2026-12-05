# spare a little.

**Spare a little. Make my day.**

以 Next.js 建置的個人加密貨幣收款頁。提供 EVM、Solana、Bitcoin 三種地址，訪客可掃描 QR Code 或複製地址，再透過錢包或交易所轉帳。

支援英文／繁體中文切換、深淺色主題與響應式排版。首次進入首頁時，瀏覽器首選語言為繁中則顯示繁中，其餘顯示英文；後續保留語言選擇。

## 本機啟動

需要 Node.js 22+ 與 pnpm 10。

```sh
pnpm install
pnpm dev
```

啟動後開啟 [localhost:3000](http://localhost:3000)。本機開發不需要 `.env` 檔案。

## 網站設定

公開設定集中於 [`src/config/site.ts`](src/config/site.ts)，並納入版本控制：

| 欄位                 | 用途                            |
| -------------------- | ------------------------------- |
| `name`               | 網站顯示名稱                    |
| `url`                | 正式網址：`https://weston.tips` |
| `recipients.evm`     | 公開 EVM 收款地址               |
| `recipients.solana`  | 公開 Solana 收款地址            |
| `recipients.bitcoin` | 公開 Bitcoin 主網收款地址       |

介面提供 EVM、Solana、Bitcoin 三個選項。EVM 地址供 Ethereum、Base、Arbitrum One、OP Mainnet、Polygon PoS 共用，支援網路列於地址下方；Solana 與 Bitcoin 使用各自的地址，Bitcoin 僅支援主網。未設定或格式無效的地址不會顯示對應選項。地址類型定義位於 [`src/lib/chains.ts`](src/lib/chains.ts)。

地址只經過本機基本格式檢查，頁面原樣顯示完整地址。QR Code 只包含地址，不指定幣種與金額；轉帳時在錢包或交易所選擇相同網路。

`url` 用於 canonical、sitemap 與網站 metadata；本機仍可從 `http://localhost:3000` 開啟，無需覆寫設定。英文與繁體中文文案統一放在 `messages/en.json`、`messages/zh-TW.json`。

## 部署

專案可部署至 Vercel，無需額外設定環境變數。

1. 在 `src/config/site.ts` 設定顯示名稱、正式網址與收款地址，並提交至 Git。
2. 在 Vercel 匯入 Git 儲存庫，選擇 Next.js、Node.js 22，使用 `pnpm build` 建置。
3. 完成部署，並綁定設定檔中使用的正式網域。

設定變更需重新建置與部署才會生效。

網站僅展示公開收款資訊，不連接錢包、不簽署或發送交易，也不查詢鏈上資料。執行時不需要 RPC、資料庫或背景服務。

## 瀏覽器資料

Cookie 只保存首次判斷或手動選擇的語言，local storage 只用來保存主題。地址類型選擇與複製提示僅存在當前頁面。網站不收集姓名、留言或交易紀錄；不會存取訪客的錢包。

## 測試與建置

```sh
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
pnpm build
```

瀏覽器測試讀取同一份公開設定，檢查雙語切換、三種地址的顯示與複製結果、QR Code 顯示和手機排版，不涉及鏈上操作。

[產品規格](docs/PRODUCT_SPEC.md)
