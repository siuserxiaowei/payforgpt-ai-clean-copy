/**
 * PayForGPT AI Clean Copy — Popup Sandbox & Settings Controller
 * Trilingual (简体 / 繁體 / EN), zero external requests, chrome.storage.local synced.
 */
(function () {
  "use strict";

  const Cleaner = globalThis.PayForGPTCleaner;
  if (!Cleaner) return;

  const PREFS_KEY = "pfg_ai_clean_copy_prefs_v1";
  let prefs = Object.assign({}, Cleaner.DEFAULT_USER_PREFS);
  let activeMode = prefs.defaultFormat || "word";

  const I18N = {
    "zh-CN": {
      brandTitle: "AI 干净复制",
      brandSub: "纯本地零上传 · PayForGPT 工具",
      tabSandbox: "快速清洗台",
      tabSettings: "页面按钮与规则设置",
      inputTitle: "粘贴任意 AI 回答（支持 Kimi / 豆包 / Grok 等）",
      btnSample: "填入示例",
      btnClear: "清空",
      inputPlaceholder:
        "粘贴带有 **星号**、<think> 思考过程、【4:0†source】 引用或 \\(LaTeX\\) 公式的 AI 回答...",
      modeWord: "Word 富文本",
      modeWechat: "公众号 HTML",
      modeMd: "Clean MD",
      modePlain: "纯文本",
      previewLabel: "实时清洗预览",
      emptyPreview: "在上方粘贴 AI 回答，或点击「填入示例」体验一键清洗效果。",
      btnCopy: "一键干净复制",
      btnDownloadMd: "下载 .md",
      btnDownloadTxt: "下载 .txt",
      copiedWord: "✓ 已复制 Word 富文本（可直接 Ctrl+V 粘贴到 Word / WPS / 飞书）",
      copiedWechat: "✓ 已复制公众号排版（可直接粘贴到微信公众号后台编辑器）",
      copiedMd: "✓ 已复制 Clean Markdown（可直接粘贴到 Notion / Obsidian）",
      copiedPlain: "✓ 已复制无星号纯文本",
      copyEmpty: "请先粘贴内容或点击「填入示例」",
      copyFail: "复制失败，请检查剪贴板权限",
      stats: (s) => `${s.charCount} 字符 · ${s.wordCount} 词 · ${s.paragraphCount} 段 · 约 ${s.readingMinutes} 分钟`,
      pageBtnTitle: "AI 网页内嵌按钮设置",
      savedBadge: "已自动保存",
      optShowBtn: "显示页面「✨ 干净复制」按钮",
      optShowBtnDesc: "自动注入 ChatGPT / DeepSeek / Claude / Gemini 回复底部",
      optDefaultFmt: "页面按钮默认复制格式",
      rulesTitle: "文本清洗规则（页面与清洗台共用）",
      btnReset: "恢复默认",
      ruleThink: "去除 <think> 思考过程",
      ruleThinkDesc: "自动剔除 DeepSeek / 推理模型的 <think> 与 <thinking> 块",
      ruleCitations: "去除引用与联网标记",
      ruleCitationsDesc: "清理 【4:0†source】、[1]、([source](url)) 及 turn0search 标记",
      ruleLatex: "规范 LaTeX 公式定界符",
      ruleLatexDesc: "将 \\(...\\) 转为 $...$、\\[...\\] 转为 $$...$$，保护公式内 * 与 _",
      ruleCjk: "中英文自动加空格与标点规整",
      ruleCjkDesc: "在中英文/数字间自动补空格，保护 URL、代码块与公式",
      ruleEmoji: "去除 Emoji 表情符号",
      ruleEmojiDesc: "适合正式公文、论文或报告排版",
      ruleHr: "去除 --- 水平分割线",
      ruleHrDesc: "清理 AI 回答中频繁出现的 Markdown 分隔线",
      linkWeb: "网页完整版",
      linkTools: "更多免费工具",
      linkPrice: "订阅与开票指南",
      footerNote: "独立第三方本地工具 · 零数据上传",
    },
    "zh-TW": {
      brandTitle: "AI 乾淨複製",
      brandSub: "純本地零上傳 · PayForGPT 工具",
      tabSandbox: "快速清洗台",
      tabSettings: "頁面按鈕與規則設定",
      inputTitle: "貼上任意 AI 回答（支援 Kimi / 豆包 / Grok 等）",
      btnSample: "填入範例",
      btnClear: "清空",
      inputPlaceholder:
        "貼上帶有 **星號**、<think> 思考過程、【4:0†source】 引用或 \\(LaTeX\\) 公式的 AI 回答...",
      modeWord: "Word 富文字",
      modeWechat: "公眾號 HTML",
      modeMd: "Clean MD",
      modePlain: "純文字",
      previewLabel: "即時清洗預覽",
      emptyPreview: "在上方貼上 AI 回答，或點擊「填入範例」體驗一鍵清洗效果。",
      btnCopy: "一鍵乾淨複製",
      btnDownloadMd: "下載 .md",
      btnDownloadTxt: "下載 .txt",
      copiedWord: "✓ 已複製 Word 富文字（可直接貼上到 Word / WPS / Google Docs）",
      copiedWechat: "✓ 已複製公眾號排版（可直接貼上到微信公眾號編輯器）",
      copiedMd: "✓ 已複製 Clean Markdown（可直接貼上到 Notion / Obsidian）",
      copiedPlain: "✓ 已複製無星號純文字",
      copyEmpty: "請先貼上內容或點擊「填入範例」",
      copyFail: "複製失敗，請檢查剪貼簿權限",
      stats: (s) => `${s.charCount} 字元 · ${s.wordCount} 詞 · ${s.paragraphCount} 段 · 約 ${s.readingMinutes} 分鐘`,
      pageBtnTitle: "AI 網頁內嵌按鈕設定",
      savedBadge: "已自動儲存",
      optShowBtn: "顯示頁面「✨ 乾淨複製」按鈕",
      optShowBtnDesc: "自動注入 ChatGPT / DeepSeek / Claude / Gemini 回覆底部",
      optDefaultFmt: "頁面按鈕預設複製格式",
      rulesTitle: "文字清洗規則（頁面與清洗台共用）",
      btnReset: "恢復預設",
      ruleThink: "去除 <think> 思考過程",
      ruleThinkDesc: "自動剔除 DeepSeek / 推理模型的 <think> 與 <thinking> 區塊",
      ruleCitations: "去除引用與聯網標記",
      ruleCitationsDesc: "清理 【4:0†source】、[1]、([source](url)) 及 turn0search 標記",
      ruleLatex: "規範 LaTeX 公式定界符",
      ruleLatexDesc: "將 \\(...\\) 轉為 $...$、\\[...\\] 轉為 $$...$$，保護公式內 * 與 _",
      ruleCjk: "中英文自動加空格與標點規整",
      ruleCjkDesc: "在中英文/數字間自動補空格，保護 URL、程式碼區塊與公式",
      ruleEmoji: "去除 Emoji 表情符號",
      ruleEmojiDesc: "適合正式公文、論文或報告排版",
      ruleHr: "去除 --- 水平分隔線",
      ruleHrDesc: "清理 AI 回答中頻繁出現的 Markdown 分隔線",
      linkWeb: "網頁完整版",
      linkTools: "更多免費工具",
      linkPrice: "訂閱與開票指南",
      footerNote: "獨立第三方本地工具 · 零資料上傳",
    },
    en: {
      brandTitle: "AI Clean Copy",
      brandSub: "Local-only · Zero Upload · PayForGPT",
      tabSandbox: "Clean Sandbox",
      tabSettings: "Page Button & Rules",
      inputTitle: "Paste any AI reply (Kimi / Grok / Perplexity / etc.)",
      btnSample: "Sample",
      btnClear: "Clear",
      inputPlaceholder:
        "Paste AI output with **asterisks**, <think> blocks, 【4:0†source】 citations or \\(LaTeX\\) math...",
      modeWord: "Word Rich",
      modeWechat: "WeChat HTML",
      modeMd: "Clean MD",
      modePlain: "Plain Text",
      previewLabel: "Live Cleaned Preview",
      emptyPreview: "Paste any AI answer above or click Sample to preview cleaned output.",
      btnCopy: "One-Click Clean Copy",
      btnDownloadMd: "Download .md",
      btnDownloadTxt: "Download .txt",
      copiedWord: "✓ Copied Word rich text — paste directly into Word, WPS or Docs",
      copiedWechat: "✓ Copied WeChat MP HTML — paste directly into WeChat editor",
      copiedMd: "✓ Copied Clean Markdown — ready for Notion or Obsidian",
      copiedPlain: "✓ Copied clean plain text (no ** asterisks)",
      copyEmpty: "Paste some text or click Sample first",
      copyFail: "Copy failed — please check clipboard permission",
      stats: (s) => `${s.charCount} chars · ${s.wordCount} words · ${s.paragraphCount} paras · ~${s.readingMinutes} min`,
      pageBtnTitle: "In-Page Copy Button",
      savedBadge: "Saved",
      optShowBtn: "Show in-page ✨ Clean Copy button",
      optShowBtnDesc: "Adds a compact pill below ChatGPT, DeepSeek, Claude & Gemini replies",
      optDefaultFmt: "Default format for page button",
      rulesTitle: "Cleaning Rules (Shared by Page & Sandbox)",
      btnReset: "Reset",
      ruleThink: "Strip <think> reasoning tags",
      ruleThinkDesc: "Removes DeepSeek / reasoning model <think> and <thinking> blocks",
      ruleCitations: "Remove citation markers",
      ruleCitationsDesc: "Strips 【4:0†source】, [1], ([source](url)) & turn0search tokens",
      ruleLatex: "Normalize LaTeX delimiters",
      ruleLatexDesc: "Converts \\(...\\) to $...$ and \\[...\\] to $$...$$ while protecting * and _",
      ruleCjk: "Auto CJK-Latin spacing",
      ruleCjkDesc: "Adds spaces between CJK & Latin/digits while protecting URLs & math",
      ruleEmoji: "Remove Emoji characters",
      ruleEmojiDesc: "Useful for formal reports, docs and academic writing",
      ruleHr: "Remove --- horizontal rules",
      ruleHrDesc: "Strips repeated Markdown divider lines",
      linkWeb: "Full Web Version",
      linkTools: "More Free Tools",
      linkPrice: "Billing & Plans",
      footerNote: "Independent Local Utility · Zero Data Upload",
    },
  };

  function t(key) {
    const dict = I18N[prefs.lang] || I18N["zh-CN"];
    return dict[key] ?? I18N["zh-CN"][key] ?? key;
  }

  const els = {
    rawInput: document.getElementById("raw-input"),
    previewRich: document.getElementById("preview-rich"),
    previewCode: document.getElementById("preview-code"),
    statsBar: document.getElementById("stats-bar"),
    btnSample: document.getElementById("btn-sample"),
    btnClear: document.getElementById("btn-clear"),
    btnCopy: document.getElementById("btn-copy"),
    btnDownload: document.getElementById("btn-download"),
    copyStatus: document.getElementById("copy-status"),
    savedBadge: document.getElementById("saved-badge"),
    optShowBtn: document.getElementById("opt-show-page-btn"),
    optDefaultFmt: document.getElementById("opt-default-format"),
    optThink: document.getElementById("opt-think"),
    optCitations: document.getElementById("opt-citations"),
    optLatex: document.getElementById("opt-latex"),
    optCjk: document.getElementById("opt-cjk"),
    optEmoji: document.getElementById("opt-emoji"),
    optHr: document.getElementById("opt-hr"),
    btnReset: document.getElementById("btn-reset"),
  };

  let savedTimer = null;
  let statusTimer = null;

  function savePrefs(showBadge) {
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ [PREFS_KEY]: prefs });
    }
    if (showBadge && els.savedBadge) {
      els.savedBadge.classList.add("show");
      clearTimeout(savedTimer);
      savedTimer = setTimeout(() => els.savedBadge.classList.remove("show"), 1400);
    }
  }

  function applyI18n() {
    document.documentElement.lang = prefs.lang;
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      const val = t(key);
      if (typeof val === "string") node.textContent = val;
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
      const key = node.getAttribute("data-i18n-placeholder");
      const val = t(key);
      if (typeof val === "string") node.setAttribute("placeholder", val);
    });
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === prefs.lang);
    });
    updateDownloadLabel();
    renderPreview();
  }

  function syncSettingsUI() {
    els.optShowBtn.checked = Boolean(prefs.showPageButton);
    els.optDefaultFmt.value = prefs.defaultFormat || "word";
    els.optThink.checked = Boolean(prefs.stripThinkingTags);
    els.optCitations.checked = Boolean(prefs.removeCitations);
    els.optLatex.checked = Boolean(prefs.normalizeLatex);
    els.optCjk.checked = Boolean(prefs.cjkSpacing);
    els.optEmoji.checked = Boolean(prefs.removeEmoji);
    els.optHr.checked = Boolean(prefs.stripHorizontalRules);
  }

  function updateDownloadLabel() {
    els.btnDownload.textContent =
      activeMode === "plain" ? t("btnDownloadTxt") : t("btnDownloadMd");
  }

  function getCleanedOutput() {
    const raw = els.rawInput.value || "";
    const cleanedMd = Cleaner.cleanMarkdown(raw, {
      stripThinkingTags: prefs.stripThinkingTags,
      removeCitations: prefs.removeCitations,
      normalizeLatex: prefs.normalizeLatex,
      collapseBlankLines: prefs.collapseBlankLines,
      trimTrailingSpaces: prefs.trimTrailingSpaces,
      cjkSpacing: prefs.cjkSpacing,
      removeEmoji: prefs.removeEmoji,
      stripHorizontalRules: prefs.stripHorizontalRules,
    });

    const plain = Cleaner.markdownToPlainText(cleanedMd);
    const html =
      activeMode === "wechat"
        ? Cleaner.markdownToRichHtml(cleanedMd, "wechat")
        : activeMode === "word"
          ? Cleaner.markdownToRichHtml(cleanedMd, "word")
          : "";

    return { cleanedMd, plain, html };
  }

  function renderPreview() {
    const { cleanedMd, plain, html } = getCleanedOutput();
    const statsTarget = activeMode === "plain" ? plain : cleanedMd;
    const stats = Cleaner.computeTextStats(statsTarget);
    const statsFn = (I18N[prefs.lang] || I18N["zh-CN"]).stats;
    els.statsBar.textContent = statsFn(stats);

    const isRich = activeMode === "word" || activeMode === "wechat";
    els.previewRich.classList.toggle("hidden", !isRich);
    els.previewCode.classList.toggle("hidden", isRich);

    if (!cleanedMd) {
      els.previewRich.innerHTML = `<div class="preview-rich-empty">${Cleaner.escapeHtml(t("emptyPreview"))}</div>`;
      els.previewCode.textContent = t("emptyPreview");
      return;
    }

    if (isRich) {
      // markdownToRichHtml escapes all user text and sanitizes URLs
      els.previewRich.innerHTML = html;
    } else {
      els.previewCode.textContent = activeMode === "plain" ? plain : cleanedMd;
    }
  }

  function setStatus(msg) {
    els.copyStatus.textContent = msg;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      els.copyStatus.textContent = "";
    }, 2600);
  }

  async function handleCopy() {
    const { cleanedMd, plain, html } = getCleanedOutput();
    if (!cleanedMd) {
      setStatus(t("copyEmpty"));
      return;
    }

    const isRich = activeMode === "word" || activeMode === "wechat";
    let ok = false;

    if (isRich && navigator.clipboard && navigator.clipboard.write && typeof ClipboardItem !== "undefined") {
      try {
        const item = new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([plain], { type: "text/plain" }),
        });
        await navigator.clipboard.write([item]);
        ok = true;
      } catch (_) {
        // fallback below
      }
    }

    if (!ok && !isRich && navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(activeMode === "plain" ? plain : cleanedMd);
        ok = true;
      } catch (_) {
        // fallback below
      }
    }

    if (!ok) {
      try {
        if (isRich) {
          const box = document.createElement("div");
          box.style.position = "fixed";
          box.style.left = "-99999px";
          box.innerHTML = html;
          document.body.appendChild(box);
          const range = document.createRange();
          range.selectNodeContents(box);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          ok = document.execCommand("copy");
          sel.removeAllRanges();
          box.remove();
        } else {
          const ta = document.createElement("textarea");
          ta.value = activeMode === "plain" ? plain : cleanedMd;
          ta.style.position = "fixed";
          ta.style.left = "-99999px";
          document.body.appendChild(ta);
          ta.select();
          ok = document.execCommand("copy");
          ta.remove();
        }
      } catch (_) {
        ok = false;
      }
    }

    if (!ok) {
      setStatus(t("copyFail"));
      return;
    }

    const msgMap = {
      word: t("copiedWord"),
      wechat: t("copiedWechat"),
      markdown: t("copiedMd"),
      plain: t("copiedPlain"),
    };
    setStatus(msgMap[activeMode] || t("copiedWord"));
  }

  function handleDownload() {
    const { cleanedMd, plain } = getCleanedOutput();
    if (!cleanedMd) {
      setStatus(t("copyEmpty"));
      return;
    }

    const isPlain = activeMode === "plain";
    const content = isPlain ? plain : cleanedMd;
    const ext = isPlain ? "txt" : "md";
    const mime = isPlain ? "text/plain;charset=utf-8" : "text/markdown;charset=utf-8";
    const stamp = new Date().toISOString().slice(0, 10);
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ai-clean-copy-${stamp}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function bindEvents() {
    // Language switcher
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        prefs.lang = btn.getAttribute("data-lang") || "zh-CN";
        savePrefs(false);
        applyI18n();
      });
    });

    // Tabs
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        document.querySelectorAll(".tab-btn").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        document.getElementById("panel-sandbox").classList.toggle("hidden", target !== "sandbox");
        document.getElementById("panel-settings").classList.toggle("hidden", target !== "settings");
      });
    });

    // Output mode pills
    document.querySelectorAll(".mode-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        activeMode = pill.getAttribute("data-mode") || "word";
        document.querySelectorAll(".mode-pill").forEach((p) => {
          p.classList.toggle("active", p === pill);
        });
        updateDownloadLabel();
        renderPreview();
      });
    });

    // Sandbox actions
    els.rawInput.addEventListener("input", renderPreview);
    els.btnSample.addEventListener("click", () => {
      els.rawInput.value = Cleaner.SAMPLE_AI_INPUT;
      renderPreview();
    });
    els.btnClear.addEventListener("click", () => {
      els.rawInput.value = "";
      renderPreview();
    });
    els.btnCopy.addEventListener("click", handleCopy);
    els.btnDownload.addEventListener("click", handleDownload);

    // Settings bindings
    const onSettingChange = () => {
      prefs.showPageButton = els.optShowBtn.checked;
      prefs.defaultFormat = els.optDefaultFmt.value;
      prefs.stripThinkingTags = els.optThink.checked;
      prefs.removeCitations = els.optCitations.checked;
      prefs.normalizeLatex = els.optLatex.checked;
      prefs.cjkSpacing = els.optCjk.checked;
      prefs.removeEmoji = els.optEmoji.checked;
      prefs.stripHorizontalRules = els.optHr.checked;
      savePrefs(true);
      renderPreview();
    };

    [
      els.optShowBtn,
      els.optDefaultFmt,
      els.optThink,
      els.optCitations,
      els.optLatex,
      els.optCjk,
      els.optEmoji,
      els.optHr,
    ].forEach((el) => el.addEventListener("change", onSettingChange));

    els.btnReset.addEventListener("click", () => {
      const currentLang = prefs.lang;
      prefs = Object.assign({}, Cleaner.DEFAULT_USER_PREFS, { lang: currentLang });
      syncSettingsUI();
      savePrefs(true);
      renderPreview();
    });
  }

  function init() {
    bindEvents();
    const applyLoaded = () => {
      activeMode = prefs.defaultFormat || "word";
      document.querySelectorAll(".mode-pill").forEach((p) => {
        p.classList.toggle("active", p.getAttribute("data-mode") === activeMode);
      });
      syncSettingsUI();
      applyI18n();
    };

    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get([PREFS_KEY], (res) => {
        if (res && res[PREFS_KEY]) {
          prefs = Object.assign({}, Cleaner.DEFAULT_USER_PREFS, res[PREFS_KEY]);
        }
        applyLoaded();
      });
    } else {
      applyLoaded();
    }
  }

  init();
})();
