# Career Planner

## A. 專案介紹

這是一個個人生涯規劃與每日行動助理系統，使用 HTML、CSS、JavaScript 製作。

它可以讓你在瀏覽器中：

- 新增、編輯、刪除任務
- 標記任務完成
- 新增與刪除固定行程
- 產生今日計畫
- 產生本週計畫
- 產生週回顧模板
- 匯出與匯入 JSON，手動同步手機與電腦資料

資料會儲存在瀏覽器的 localStorage，不需要後端資料庫。專案可以直接部署到 GitHub Pages，並支援手機加入主畫面，以 PWA 方式使用。

## B. 如何在本機開啟

方式一：直接打開 `index.html`

1. 打開 `career-planner-html` 資料夾。
2. 雙擊 `index.html`。
3. 用瀏覽器開始使用。

方式二：使用 Python server

```powershell
python -m http.server 8000
```

接著在瀏覽器打開：

```text
http://localhost:8000/
```

使用 Python server 時，PWA 的 service worker 可以正常測試；直接雙擊 `index.html` 時，瀏覽器通常不允許 service worker，但基本功能仍可使用。

## C. 如何上傳到 GitHub

1. 到 GitHub 建立新 repository。
2. repository 名稱可以叫 `career-planner-html`。
3. 在本機專案資料夾執行：

```powershell
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/你的帳號/career-planner-html.git
git push -u origin main
```

## D. 如何開啟 GitHub Pages

1. 打開 GitHub repository。
2. 進入 `Settings`。
3. 找到 `Pages`。
4. `Source` 選 `Deploy from a branch`。
5. `Branch` 選 `main`。
6. `Folder` 選 `/root`。
7. 儲存後等待 GitHub 產生網址。
8. 網址通常會是：

```text
https://你的帳號.github.io/career-planner-html/
```

## E. 手機如何使用

1. 用手機瀏覽器打開 GitHub Pages 網址。
2. iPhone 使用 Safari，點分享，選「加入主畫面」。
3. Android 使用 Chrome，點選單，選「加入主畫面」。
4. 加入後可以像 App 一樣從主畫面打開。

## F. 重要提醒

- localStorage 是存在個別瀏覽器裡。
- 手機和電腦資料不會自動同步。
- 如果你在手機新增任務，電腦不會自動看到。
- 如果你清除瀏覽器資料，任務與行程可能會消失。
- 如果要跨裝置同步，未來可以升級 Firebase、Supabase、Google Sheets 或 GitHub Gist。

## 手動同步手機與電腦

目前版本提供 JSON 匯出/匯入，適合在沒有後端資料庫時手動同步。

從電腦同步到手機：

1. 在電腦打開 GitHub Pages 網站。
2. 按「匯出資料」，下載 `career-planner-backup-日期.json`。
3. 用 AirDrop、LINE、Google Drive、iCloud Drive 或 email 把 JSON 檔傳到手機。
4. 在手機打開同一個 GitHub Pages 網站。
5. 按「匯入資料」，選剛剛的 JSON 檔。
6. 確認覆蓋後，手機會載入電腦的任務與行程。

從手機同步回電腦也是同樣流程：手機匯出 JSON，再到電腦匯入。

提醒：匯入會覆蓋目前這台裝置上的任務與行程。匯入前如果不確定，建議先在目前裝置按「匯出資料」做一份備份。

## G. 未來升級方向

- 加入 Google Calendar
- 加入雲端同步
- 加入登入系統
- 升級成 React
- 匯出 CSV 或 JSON
- 加入每日提醒功能

## GitHub Pages 相容性

這個專案是純前端靜態網站，不需要後端，因此可以部署到 GitHub Pages。

專案使用相對路徑：

- `./style.css`
- `./app.js`
- `./manifest.json`
- `./service-worker.js`
- `./icons/icon-192.png`
- `./icons/icon-512.png`

因此部署在子路徑 `/career-planner-html/` 時也能正常運作。

## 資料儲存位置

任務與行程存在瀏覽器 localStorage，key 為：

```text
careerPlannerHtml.v1
```

service worker 只負責快取網頁檔案，讓頁面可以離線開啟；它不會改動 localStorage。
