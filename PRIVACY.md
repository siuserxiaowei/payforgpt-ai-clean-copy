# Privacy Policy — AI Clean Copy (PayForGPT)

Last updated: 2026-12-03

**AI Clean Copy — 一键干净复制 AI 回答到 Word / 公众号 (PayForGPT)** is designed as a **100% local-only** browser extension.

## 1. Zero Data Collection & Zero Upload
- All text cleaning, DOM-to-Markdown extraction, HTML formatting, and clipboard writes happen **entirely inside your local browser**.
- The extension makes **zero network requests** to PayForGPT or any third-party server.
- We do **not** collect, store, transmit, sell, or log any AI prompts, AI replies, browsing history, cookies, session tokens, IP addresses, or telemetry.

## 2. Minimal Permissions
- **`storage` (`chrome.storage.local`)**: Used exclusively to store your local preferences (UI language, in-page button toggle, default copy format, and text-cleaning switches). Data stays strictly on your device.
- **Content Script Site Access**: Restricted strictly to `https://chatgpt.com/*`, `https://chat.openai.com/*`, `https://chat.deepseek.com/*`, `https://claude.ai/*`, and `https://gemini.google.com/*` solely to render the optional `✨ Clean Copy` button on assistant replies and read the specific reply DOM node when you click the button.
- No `cookies`, `tabs`, `history`, `webRequest`, or `<all_urls>` permissions are requested.

## 3. External Links
The extension popup contains optional informational links to `payforgpt.com` (`payforgpt.com/tools/chatgpt-markdown`, `payforgpt.com/tools`, `payforgpt.com/price`). These links are only opened if you explicitly click them.

## 4. Independence Disclaimer
This is an independent open-source utility developed by PayForGPT (`https://payforgpt.com`). It is not affiliated with, endorsed by, or sponsored by OpenAI, DeepSeek, Anthropic, Google, Microsoft, or Tencent.

## 5. Contact
For privacy questions or security disclosures, please open an issue in this repository or visit [https://payforgpt.com/privacy](https://payforgpt.com/privacy).
