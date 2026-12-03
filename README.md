# AI Clean Copy — 一键干净复制 AI 回答到 Word / 公众号 (PayForGPT)

> Local-only, zero-upload Chrome & Microsoft Edge Manifest V3 extension by [PayForGPT](https://payforgpt.com/tools/chatgpt-markdown).
> 一键把 ChatGPT / DeepSeek / Claude / Gemini 回答干净复制到 Word、WPS、微信公众号与 Markdown，自动去除 `**` 星号、`<think>` 思考过程、`【4:0†source】` 引用标记，并保护代码块与 LaTeX 数学公式。

![Before & After Comparison](store-assets/screenshot-1-before-after-1280x800.png)

## ✨ Core Features

- **Unobtrusive In-Page Button (`✨ 干净复制`)**: Automatically injected at the bottom of assistant replies on:
  - **ChatGPT** (`chatgpt.com`, `chat.openai.com`)
  - **DeepSeek** (`chat.deepseek.com`)
  - **Claude** (`claude.ai`)
  - **Gemini** (`gemini.google.com`)
  - Light & dark theme adaptive, with a split dropdown to switch formats on the fly.
- **4 Output Formats (Rich Clipboard `text/html` + `text/plain`)**:
  1. **Word / WPS Rich Text**: Flat inline CSS (zero `<style>` tags), crisp 1px table borders, subtle code blocks and callouts.
  2. **WeChat MP HTML (`公众号排版`)**: PayForGPT emerald editorial inline styling (`#047857`, 15px 1.75 line-height) ready for direct paste into WeChat MP editor.
  3. **Clean Markdown**: Ready for Notion, Obsidian, or GitHub.
  4. **Plain Text (`无星号纯文本`)**: Strips `**`, `###`, `>` cleanly while preserving `*` and `_` inside math formulas (`$a*b*c$`, `$x_1 + x_2$`).
- **Battle-Tested Zero-Dependency Cleaner (`lib/cleaner.js`)**:
  - Strips DeepSeek / reasoning `<think>` and `<thinking>` blocks (and collapsible DOM thinking accordions).
  - Removes ChatGPT citations (`【4:0†source】`, `[1]`, `[1-3]`, `([source](url))`, `turn0search3`, private-use citation glyphs).
  - Normalizes LaTeX delimiters (`\(...\)` → `$...$`, `\[...\]` → `$$...$$`) and extracts KaTeX/MathJax TeX annotations cleanly.
  - Protects fenced code blocks, inline code, and URLs from accidental edits.
  - Optional toggles: CJK-Latin spacing (`中英文自动加空格`), Emoji removal, horizontal rule (`---`) removal.
- **Offline Popup Sandbox (Works with Any AI)**:
  - Paste replies from Kimi, 豆包, Grok, Perplexity, or any LLM into the popup for live preview, word/char stats, one-click rich copy, and `.md`/`.txt` download.
  - Trilingual UI: **简体中文** / **繁體中文** / **English**.

## 🔒 Privacy & Minimal Permissions

- **100% local execution** — zero network requests, zero tracking, zero data upload.
- Manifest V3 declares **`"permissions": ["storage"]` ONLY** (to save user preferences locally).
- See [PRIVACY.md](PRIVACY.md) for full details.

## 📦 Local Installation (Chrome / Edge)

1. Clone this repository or download `dist/payforgpt-ai-clean-copy-v1.0.0.zip` and unzip it.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Enable **Developer mode**.
4. Click **Load unpacked** and select this repository folder.

## 🧪 Development, Testing & Packaging

```bash
# Run unit tests (Node.js 20+, zero dependencies)
node --test tests/cleaner.test.mjs

# Regenerate RGBA icons (requires macOS Google Chrome + Python Pillow)
python3 scripts/gen-icons.py

# Regenerate 24-bit RGB store screenshots & promo tile
python3 scripts/render-store-assets.py

# Build Chrome Web Store / Edge Add-ons release zip
./scripts/build-zip.sh
```

## 📁 Project Structure

```text
payforgpt-ai-clean-copy/
├── manifest.json            # Chrome/Edge MV3 manifest (permissions: ["storage"] only)
├── lib/cleaner.js           # Zero-dependency UMD core cleaner & DOM-to-Markdown engine
├── content/
│   ├── inject.js            # Resilient in-page pill & quick menu for 4 AI platforms
│   └── inject.css           # Light/dark adaptive unobtrusive toolbar styles
├── popup.html / .css / .js  # Trilingual Paste & Clean Sandbox + Settings UI
├── icons/                   # 16, 32, 48, 128 RGBA PNG icons
├── tests/cleaner.test.mjs   # Node built-in test suite
├── scripts/
│   ├── gen-icons.py         # Icon generator
│   ├── render-store-assets.py # Store 24-bit RGB screenshot & promo tile generator
│   └── build-zip.sh         # Store zip packager
├── store-assets/            # 1280x800 screenshots (x3) + 440x280 promo tile
├── dist/                    # Packaged extension zip
├── STORE_LISTING.md         # Chrome Web Store & Edge Add-ons copy kit
├── PRIVACY.md               # Local-only privacy policy
└── LICENSE                  # MIT License
```

## 🔗 Links

- Online Web Version: [https://payforgpt.com/tools/chatgpt-markdown](https://payforgpt.com/tools/chatgpt-markdown)
- More Free AI Tools: [https://payforgpt.com/tools](https://payforgpt.com/tools)
- Billing & Enterprise Invoice Guide: [https://payforgpt.com/price](https://payforgpt.com/price)
