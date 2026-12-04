# Chrome Web Store & Microsoft Edge Add-ons Listing Kit

Ready-to-paste submission kit for **Chrome Web Store** and **Microsoft Edge Add-ons** (v1.0.0).

---

## 1. Extension Name (<= 45–75 chars)

- **简体中文 (`zh_CN`)**：`AI 干净复制 — 一键复制 AI 回答到 Word / 公众号 (PayForGPT)`
- **繁體中文 (`zh_TW` / `zh_HK`)**：`AI 乾淨複製 — 一鍵複製 AI 回答到 Word / 公眾號 (PayForGPT)`
- **English (`en`)**：`AI Clean Copy — Clean Paste to Word, WeChat & Markdown (PayForGPT)`

---

## 2. Short Description / Summary (<= 132 chars)

- **简体中文**：`纯本地零上传！一键干净复制 ChatGPT / DeepSeek / Claude / Gemini 回答到 Word 与公众号，去除 ** 星号、<think> 与引用标记。`
- **繁體中文**：`純本地零上傳！一鍵乾淨複製 ChatGPT / DeepSeek / Claude / Gemini 回答到 Word 與公眾號，去除 ** 星號、<think> 與引用標記。`
- **English**：`Local-only cleaner to copy ChatGPT, DeepSeek, Claude & Gemini replies to Word, WeChat MP & Markdown without ** asterisks or <think> tags.`

---

## 3. Detailed Description

### 简体中文（Chrome Web Store / Edge Add-ons）
从 ChatGPT、DeepSeek、Claude 或 Gemini 复制回答到 Word、WPS、飞书或微信公众号时，是不是经常被满屏的 `**星号**`、`###`、`<think>` 思考过程、`【4:0†source】` 引用角标、以及变成斜体的数学公式搞崩溃？

**AI Clean Copy（PayForGPT 出品）**是一款纯本地、零上传的浏览器扩展，帮你一键把 AI 回答洗净并按目标平台格式直接复制到剪贴板：

✨ **四大核心能力**
1. **AI 网页内嵌「✨ 干净复制」按钮**：自动在 ChatGPT (`chatgpt.com` / `chat.openai.com`)、DeepSeek (`chat.deepseek.com`)、Claude (`claude.ai`)、Gemini (`gemini.google.com`) 的每条 AI 回复底部注入小巧按钮，支持一键复制或下拉切换 4 种格式，适配深色/浅色主题，不破坏原网页布局。
2. **4 种一键输出模式**：
   - **Word / WPS 富文本**：零 `<style>` 纯内联 CSS，保留清晰标题层级、1px 边框表格、代码块与引用块，Ctrl+V / Cmd+V 粘贴到 Word / WPS / Google Docs / 飞书一步到位。
   - **公众号排版 HTML**：内置翡翠绿编辑风内联样式（15px 1.75 倍行距、高对比表格与引用卡片），直接粘贴到微信公众号后台不丢样式。
   - **Clean Markdown**：去除 `<think>`、引用角标并规范公式定界符，适合粘贴到 Notion / Obsidian / GitHub。
   - **无星号纯文本**：干净去除 `**`、`###`、`>` 等符号，同时严格保护数学公式内的 `*` 与 `_`。
3. **精准保护代码块与数学公式**：
   - 自动剔除 DeepSeek / 推理模型的 `<think>` / `<thinking>` 思考块；
   - 自动清理 ChatGPT 联网标记（`【4:0†source】`、`[1]`、`([source](url))`、`turn0search3`）；
   - 将 `\(...\)` 规范为 `$...$`、`\[...\]` 规范为 `$$...$$`，严格保护 `$a*b*c$`、`$x_1 + x_2$` 不被误判为斜体，同时保护 fenced 代码块内的所有字符不被误删；
   - 支持按需开启「中英文自动加空格」「去除 Emoji」「去除水平分割线」。
4. **内置离线「快速清洗台」Popup**：点击浏览器扩展图标即可粘贴来自 Kimi、豆包、Grok、Perplexity 等任意 AI 的文本，实时预览、统计字数、一键复制或导出 `.md` / `.txt`。支持 简体 / 繁體 / English 三语切换。

🔒 **极简权限与隐私承诺**
- 100% 纯本地运行，**零数据上传、零统计追踪、零外部服务器通信**；
- Manifest V3 仅申请 `storage` 权限（仅用于保存你的语言与清洗开关偏好）；
- 不申请 `cookies`、`tabs`、`history` 或 `webRequest` 权限。

🌐 在线网页完整版：https://payforgpt.com/tools/chatgpt-markdown

---

### 繁體中文（zh_TW / zh_HK）
從 ChatGPT、DeepSeek、Claude 或 Gemini 複製回答到 Word、Google Docs 或微信公眾號時，常遇到滿版 `**星號**`、`###`、`<think>` 思考過程、`【4:0†source】` 引用角標，甚至數學公式裡的 `*` 與 `_` 被誤判為斜體。

**AI Clean Copy（PayForGPT 出品）**為純本地、零上傳的瀏覽器擴充功能：
- **網頁內嵌「✨ 乾淨複製」按鈕**：支援 ChatGPT、DeepSeek、Claude、Gemini，自動適配深淺色主題。
- **4 種輸出模式**：Word 富文字、公眾號內聯 HTML、Clean Markdown、無星號純文字（同時寫入 `text/html` 與 `text/plain` 剪貼簿）。
- **精準保護公式與程式碼**：自動移除 `<think>` 思考塊與引用標記，規範 `\(...\)` → `$...$` 與 `\[...\]` → `$$...$$`，絕不破壞 `$a*b*c$` 與程式碼區塊。
- **內建「快速清洗台」**：支援任意 AI（Kimi / 豆包 / Grok / Perplexity），即時預覽並支援匯出 `.md` / `.txt`，提供 简体 / 繁體 / EN 三語介面。
- **零資料上傳**：僅申請 `storage` 權限儲存個人設定，完全不連線外部伺服器。

---

### English
Tired of broken `**asterisks**`, DeepSeek `<think>` reasoning blocks, ChatGPT `【4:0†source】` / `turn0search3` citation artifacts, and mangled LaTeX math when copying AI answers into Microsoft Word, Google Docs, Notion, or WeChat MP?

**AI Clean Copy by PayForGPT** is a 100% local-only Chrome & Edge Manifest V3 extension that cleans and formats AI replies in a single click:
- **Unobtrusive In-Page Button**: Automatically adds a compact `✨ Clean Copy` pill + 4-format quick menu below assistant replies on **ChatGPT**, **DeepSeek**, **Claude**, and **Gemini** (light & dark mode aware).
- **4 Output Formats**:
  1. **Word / Docs Rich Text** (flat inline CSS, crisp 1px tables, clean code blocks & callouts)
  2. **WeChat MP Editorial HTML** (zero `<style>` tags, emerald-accented inline formatting)
  3. **Clean Markdown** (ideal for Notion & Obsidian)
  4. **Plain Text** (strips `**` / `###` / `>` while preserving math `*` and `_`)
- **Smart Protection**: Strips `<think>` / `<thinking>` blocks and citation markers while strictly protecting fenced code blocks, inline code, URLs, and LaTeX math (`$a*b*c$`, `$x_1 + x_2$`, `\(...\)` -> `$...$`, `\[...\]` -> `$$...$$`).
- **Offline Popup Sandbox**: Works with any AI (Kimi, Grok, Perplexity, Doubao, etc.) with live preview, word/char stats, one-click rich copy, `.md`/`.txt` export, and trilingual UI (`简体` / `繁體` / `EN`).
- **Privacy First**: Zero network calls, zero telemetry, zero remote code. Only requests `storage` permission to persist your preferences locally.

---

## 4. Official URLs & Metadata

- **Category**: Productivity / Workflow & Planning
- **Homepage / Official URL**: `https://payforgpt.com/tools/chatgpt-markdown`
- **Support URL**: `https://payforgpt.com/tools/chatgpt-markdown`
- **Privacy Policy URL**: `https://payforgpt.com/privacy` (and `PRIVACY.md` in the open-source repository)
- **Package File**: `dist/payforgpt-ai-clean-copy-v1.0.0.zip`

---

## 5. Store Review Justifications (Chrome Web Store & Edge Add-ons)

- **Single Purpose Statement**:
  Provide a local-only utility that extracts, cleans, and copies AI assistant responses (stripping raw Markdown symbols, reasoning tags, and citation markers while preserving code blocks and LaTeX math) into Word, WeChat MP, Markdown, or plain text formats.
- **`storage` Permission Justification**:
  Used exclusively via `chrome.storage.local` to persist the user's selected UI language (`zh-CN` / `zh-TW` / `en`), default copy format, in-page button visibility toggle, and text-cleaning rule checkboxes across browser sessions and between the popup and content scripts.
- **Content Script Host Matches (`chatgpt.com`, `chat.openai.com`, `chat.deepseek.com`, `claude.ai`, `gemini.google.com`)**:
  Used solely to inject the optional `✨ Clean Copy` button on assistant response containers and extract the rendered DOM locally into clean Markdown/HTML when the user clicks the button. No page data is ever transmitted off the user's device.
- **Remote Code**:
  None. All JavaScript, CSS, and icon assets are statically bundled inside the extension package. No `eval`, no remote scripts, no external analytics.

---

## 6. Store Visual Assets & Localization Checklist

- **Built-in Store Localization (`_locales/`)**: Bundled inside `dist/payforgpt-ai-clean-copy-v1.0.0.zip` (`zh_CN`, `zh_TW`, `en`), strictly adhering to `name <= 45` chars, `short_name <= 12` chars, and `description <= 132` chars.
- `icons/icon-128.png` — 128×128 RGBA extension icon (Chrome Web Store)
- `store-assets/store-logo-300x300.png` — 300×300 24-bit RGB store logo (Required by Microsoft Edge Partner Center)
- `store-assets/screenshot-1-before-after-1280x800.png` — 1280×800 24-bit RGB
- `store-assets/screenshot-2-popup-sandbox-1280x800.png` — 1280×800 24-bit RGB
- `store-assets/screenshot-3-privacy-platforms-1280x800.png` — 1280×800 24-bit RGB
- `store-assets/small-promo-tile-440x280.png` — 440×280 24-bit RGB
- `store-assets/large-promo-tile-1400x560.png` — 1400×560 24-bit RGB (Chrome Marquee / Edge Large Promo Tile)
