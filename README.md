# IELTS everyday Training
雅思每日任務、聽讀寫說、口說題庫、單字簿、每日一文、慣用語。整站在 `ielts.html`，`index.html` 只負責轉址。
每日一文資料同時寫在 `ielts.html` 與 `daily.json`。
部署：Settings → Pages → Deploy from branch → main / (root)。

英語學習 App 在 `app/`（獨立的 manifest 與 service worker，範圍只在 app/）。每日更新不需要動 `app/`；App 的「每日一文」直接讀根目錄的 `daily.json`。
