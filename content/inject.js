/**
 * PayForGPT AI Clean Copy — Unobtrusive Content Script
 * Supports: ChatGPT (chatgpt.com / chat.openai.com), DeepSeek, Claude, Gemini.
 * Zero network calls, 100% local DOM extraction & clipboard write.
 */
(function () {
  "use strict";

  const Cleaner = globalThis.PayForGPTCleaner;
  if (!Cleaner) return;

  const PREFS_KEY = "pfg_ai_clean_copy_prefs_v1";
  let prefs = Object.assign({}, Cleaner.DEFAULT_USER_PREFS);

  const I18N = {
    "zh-CN": {
      pill: "✨ 干净复制",
      copied: "✓ 已复制",
      empty: "未检测到正文",
      defaultTag: "默认",
      formats: {
        word: "Word / WPS 富文本",
        wechat: "公众号排版 HTML",
        markdown: "Clean Markdown",
        plain: "无星号纯文本",
      },
      shortFormats: {
        word: "Word",
        wechat: "公众号",
        markdown: "Markdown",
        plain: "纯文本",
      },
      foot: "PayForGPT · 本地零上传",
      menuAria: "选择复制格式",
    },
    "zh-TW": {
      pill: "✨ 乾淨複製",
      copied: "✓ 已複製",
      empty: "未偵測到正文",
      defaultTag: "預設",
      formats: {
        word: "Word / WPS 富文字",
        wechat: "公眾號排版 HTML",
        markdown: "Clean Markdown",
        plain: "無星號純文字",
      },
      shortFormats: {
        word: "Word",
        wechat: "公眾號",
        markdown: "Markdown",
        plain: "純文字",
      },
      foot: "PayForGPT · 本地零上傳",
      menuAria: "選擇複製格式",
    },
    en: {
      pill: "✨ Clean Copy",
      copied: "✓ Copied",
      empty: "Empty message",
      defaultTag: "Default",
      formats: {
        word: "Word / Docs Rich Text",
        wechat: "WeChat MP HTML",
        markdown: "Clean Markdown",
        plain: "Plain Text (No **)",
      },
      shortFormats: {
        word: "Word",
        wechat: "WeChat",
        markdown: "Markdown",
        plain: "Plain",
      },
      foot: "PayForGPT · Local-only",
      menuAria: "Choose copy format",
    },
  };

  function getStrings() {
    return I18N[prefs.lang] || I18N["zh-CN"];
  }

  function detectPlatform() {
    const host = location.hostname.toLowerCase();
    if (host.includes("chatgpt.com") || host.includes("chat.openai.com")) return "chatgpt";
    if (host.includes("deepseek.com")) return "deepseek";
    if (host.includes("claude.ai")) return "claude";
    if (host.includes("gemini.google.com")) return "gemini";
    return "unknown";
  }

  const PLATFORM = detectPlatform();

  function isDarkTheme() {
    const html = document.documentElement;
    const body = document.body;
    if (!html) return false;
    if (
      html.classList.contains("dark") ||
      (body && body.classList.contains("dark")) ||
      html.getAttribute("data-theme") === "dark" ||
      html.getAttribute("data-color-mode") === "dark" ||
      (body && body.getAttribute("data-theme") === "dark")
    ) {
      return true;
    }
    try {
      const bg = getComputedStyle(body || html).backgroundColor;
      const match = bg && bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (match) {
        const lum = 0.299 * Number(match[1]) + 0.587 * Number(match[2]) + 0.114 * Number(match[3]);
        if (lum < 128) return true;
        if (lum >= 180) return false;
      }
    } catch (_) {
      // ignore
    }
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  /**
   * Resolve the live content element inside a message container at click time
   * so React/SPA streaming re-mounts and < 2/2 > branch switches never leave stale refs.
   */
  function resolveLiveContentEl(containerEl, fallbackEl) {
    if (!containerEl) return fallbackEl || null;
    if (PLATFORM === "chatgpt") {
      const md = containerEl.querySelector(".markdown, .prose");
      if (md) return md;
    } else if (PLATFORM === "deepseek") {
      const mds = containerEl.querySelectorAll(".ds-markdown");
      for (let i = 0; i < mds.length; i++) {
        if (!mds[i].closest(".ds-think-content, [class*='think-content']")) {
          return mds[i];
        }
      }
    } else if (PLATFORM === "claude") {
      const claudeMd = containerEl.querySelector(
        ".font-claude-response, .font-claude-message, .standard-markdown, .progressive-markdown",
      );
      if (claudeMd) return claudeMd;
    } else if (PLATFORM === "gemini") {
      const gemMd = containerEl.querySelector(".model-response-text, message-content, .markdown");
      if (gemMd) return gemMd;
    }
    if (fallbackEl && containerEl.contains(fallbackEl)) return fallbackEl;
    return containerEl;
  }

  /**
   * Locate assistant message content roots across the 4 supported platforms.
   * Returns an array of { containerEl, contentEl } pairs.
   */
  function findAssistantTargets() {
    const results = [];
    const seen = new Set();

    const addTarget = (containerEl, contentEl) => {
      if (!containerEl || !contentEl) return;
      if (seen.has(containerEl) || seen.has(contentEl)) return;
      // Avoid injecting inside nested sub-containers or tiny empty placeholders
      if (containerEl.closest("[data-pfg-cc-bound='1']") && containerEl.getAttribute("data-pfg-cc-bound") !== "1") {
        return;
      }
      const textLen = (contentEl.textContent || "").trim().length;
      if (textLen < 4) return;
      seen.add(containerEl);
      seen.add(contentEl);
      results.push({ containerEl, contentEl });
    };

    if (PLATFORM === "chatgpt") {
      const nodes = document.querySelectorAll('[data-message-author-role="assistant"]');
      nodes.forEach((msg) => {
        const md = msg.querySelector(".markdown, .prose") || msg;
        addTarget(msg, md);
      });
      if (results.length === 0) {
        document.querySelectorAll('article[data-testid^="conversation-turn-"]').forEach((art) => {
          if (art.querySelector('[data-message-author-role="user"]')) return;
          const md = art.querySelector(".markdown");
          if (md) addTarget(md.parentElement || art, md);
        });
      }
    } else if (PLATFORM === "deepseek") {
      const mdNodes = document.querySelectorAll(".ds-markdown");
      mdNodes.forEach((md) => {
        // Skip markdown blocks that live inside the collapsible DeepSeek thinking section
        if (md.closest(".ds-think-content, [class*='think-content']")) return;
        const container = md.closest("[class*='ds-message']") || md.parentElement || md;
        addTarget(container, md);
      });
    } else if (PLATFORM === "claude") {
      const candidates = document.querySelectorAll(
        '[data-testid="assistant-message"], .font-claude-response, .font-claude-message',
      );
      candidates.forEach((node) => {
        // Avoid nested duplicates (e.g. .font-claude-message inside [data-testid="assistant-message"])
        const parentMatch = node.parentElement
          ? node.parentElement.closest(
              '[data-testid="assistant-message"], .font-claude-response, .font-claude-message',
            )
          : null;
        if (parentMatch) return;
        addTarget(node, node);
      });
    } else if (PLATFORM === "gemini") {
      const responses = document.querySelectorAll("model-response");
      responses.forEach((resp) => {
        const content =
          resp.querySelector(".model-response-text, message-content, .markdown") || resp;
        addTarget(resp, content);
      });
      if (results.length === 0) {
        document.querySelectorAll(".model-response-text").forEach((el) => {
          addTarget(el.parentElement || el, el);
        });
      }
    }

    return results;
  }

  async function copyToClipboard({ format, html, plain }) {
    const isRich = format === "word" || format === "wechat";

    if (isRich && navigator.clipboard && typeof navigator.clipboard.write === "function" && typeof ClipboardItem !== "undefined") {
      try {
        const item = new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([plain], { type: "text/plain" }),
        });
        await navigator.clipboard.write([item]);
        return true;
      } catch (_) {
        // Fall through to execCommand fallback
      }
    }

    if (!isRich && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(plain);
        return true;
      } catch (_) {
        // Fall through to execCommand fallback
      }
    }

    return execCommandCopy({ isRich, html, plain });
  }

  function execCommandCopy({ isRich, html, plain }) {
    try {
      if (isRich) {
        const box = document.createElement("div");
        box.setAttribute("data-pfg-clean-copy", "temp");
        box.style.position = "fixed";
        box.style.left = "-99999px";
        box.style.top = "0";
        box.style.opacity = "0";
        box.style.pointerEvents = "none";
        box.innerHTML = html;
        document.body.appendChild(box);

        const range = document.createRange();
        range.selectNodeContents(box);
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(range);
        }
        const ok = document.execCommand("copy");
        if (sel) sel.removeAllRanges();
        box.remove();
        if (ok) return true;
      }

      const ta = document.createElement("textarea");
      ta.setAttribute("data-pfg-clean-copy", "temp");
      ta.value = plain;
      ta.style.position = "fixed";
      ta.style.left = "-99999px";
      ta.style.top = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (_) {
      return false;
    }
  }

  function buildPayload(contentEl, format) {
    const rawMd = Cleaner.htmlElementToMarkdown(contentEl);
    const cleanedMd = Cleaner.cleanMarkdown(rawMd, {
      stripThinkingTags: prefs.stripThinkingTags,
      removeCitations: prefs.removeCitations,
      normalizeLatex: prefs.normalizeLatex,
      collapseBlankLines: prefs.collapseBlankLines,
      trimTrailingSpaces: prefs.trimTrailingSpaces,
      cjkSpacing: prefs.cjkSpacing,
      removeEmoji: prefs.removeEmoji,
      stripHorizontalRules: prefs.stripHorizontalRules,
    });

    if (!cleanedMd) return null;

    if (format === "word") {
      return {
        format,
        html: Cleaner.markdownToRichHtml(cleanedMd, "word"),
        plain: Cleaner.markdownToPlainText(cleanedMd),
      };
    }
    if (format === "wechat") {
      return {
        format,
        html: Cleaner.markdownToRichHtml(cleanedMd, "wechat"),
        plain: Cleaner.markdownToPlainText(cleanedMd),
      };
    }
    if (format === "plain") {
      return {
        format,
        html: "",
        plain: Cleaner.markdownToPlainText(cleanedMd),
      };
    }
    return {
      format: "markdown",
      html: "",
      plain: cleanedMd,
    };
  }

  function closeAllMenus(exceptMenu) {
    document.querySelectorAll(".pfg-cc-menu.pfg-cc-open").forEach((m) => {
      if (m !== exceptMenu) m.classList.remove("pfg-cc-open");
    });
  }

  function refreshBarLabels(bar) {
    const s = getStrings();
    const dark = isDarkTheme();
    bar.classList.toggle("pfg-cc-dark", dark);
    bar.classList.toggle("pfg-cc-hidden", !prefs.showPageButton);

    const mainBtn = bar.querySelector(".pfg-cc-btn");
    if (mainBtn && !bar.querySelector(".pfg-cc-group.pfg-cc-copied")) {
      mainBtn.textContent = s.pill;
      mainBtn.title = `${s.pill} (${s.formats[prefs.defaultFormat] || s.formats.word})`;
    }

    const caret = bar.querySelector(".pfg-cc-caret");
    if (caret) caret.setAttribute("aria-label", s.menuAria);

    bar.querySelectorAll(".pfg-cc-item").forEach((btn) => {
      const fmt = btn.getAttribute("data-fmt");
      const labelEl = btn.querySelector(".pfg-cc-item-label");
      const badgeEl = btn.querySelector(".pfg-cc-item-badge");
      if (labelEl) labelEl.textContent = s.formats[fmt] || fmt;
      if (badgeEl) {
        badgeEl.textContent = s.defaultTag;
        badgeEl.style.display = fmt === prefs.defaultFormat ? "inline-block" : "none";
      }
    });

    const foot = bar.querySelector(".pfg-cc-menu-foot");
    if (foot) foot.textContent = s.foot;
  }

  function refreshAllBars() {
    document.querySelectorAll(".pfg-cc-bar[data-pfg-clean-copy='bar']").forEach(refreshBarLabels);
  }

  function createToolbar(containerEl, initialContentEl) {
    const bar = document.createElement("div");
    bar.className = "pfg-cc-bar";
    bar.setAttribute("data-pfg-clean-copy", "bar");

    const group = document.createElement("div");
    group.className = "pfg-cc-group";

    const mainBtn = document.createElement("button");
    mainBtn.type = "button";
    mainBtn.className = "pfg-cc-btn";

    const caretBtn = document.createElement("button");
    caretBtn.type = "button";
    caretBtn.className = "pfg-cc-caret";
    caretBtn.textContent = "▾";

    const menu = document.createElement("div");
    menu.className = "pfg-cc-menu";

    const formats = ["word", "wechat", "markdown", "plain"];
    formats.forEach((fmt) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "pfg-cc-item";
      item.setAttribute("data-fmt", fmt);

      const labelSpan = document.createElement("span");
      labelSpan.className = "pfg-cc-item-label";

      const badgeSpan = document.createElement("span");
      badgeSpan.className = "pfg-cc-item-badge";

      item.appendChild(labelSpan);
      item.appendChild(badgeSpan);
      item.addEventListener("click", (e) => {
        e.stopPropagation();
        menu.classList.remove("pfg-cc-open");
        triggerCopy(fmt);
      });
      menu.appendChild(item);
    });

    const foot = document.createElement("div");
    foot.className = "pfg-cc-menu-foot";
    menu.appendChild(foot);

    let resetTimer = null;

    async function triggerCopy(fmt) {
      const s = getStrings();
      const liveEl = resolveLiveContentEl(containerEl, initialContentEl);
      const payload = buildPayload(liveEl, fmt);
      if (!payload) {
        mainBtn.textContent = s.empty;
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          mainBtn.textContent = getStrings().pill;
        }, 1400);
        return;
      }

      const ok = await copyToClipboard(payload);
      if (ok) {
        group.classList.add("pfg-cc-copied");
        mainBtn.textContent = `${s.copied} ${s.shortFormats[fmt] || ""}`.trim();
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          group.classList.remove("pfg-cc-copied");
          mainBtn.textContent = getStrings().pill;
        }, 1800);
      }
    }

    mainBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeAllMenus();
      triggerCopy(prefs.defaultFormat || "word");
    });

    caretBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !menu.classList.contains("pfg-cc-open");
      closeAllMenus(menu);
      menu.classList.toggle("pfg-cc-open", willOpen);
    });

    group.appendChild(mainBtn);
    group.appendChild(caretBtn);
    group.appendChild(menu);
    bar.appendChild(group);

    refreshBarLabels(bar);
    return bar;
  }

  function scanAndInject() {
    if (!prefs.showPageButton) {
      refreshAllBars();
      return;
    }

    const targets = findAssistantTargets();
    for (const { containerEl, contentEl } of targets) {
      const existing = containerEl.querySelector(':scope > .pfg-cc-bar[data-pfg-clean-copy="bar"]');
      if (existing) {
        refreshBarLabels(existing);
        continue;
      }
      containerEl.setAttribute("data-pfg-cc-bound", "1");
      const bar = createToolbar(containerEl, contentEl);
      containerEl.appendChild(bar);
    }
  }

  let scanTimer = null;
  function scheduleScan() {
    if (scanTimer) return;
    scanTimer = setTimeout(() => {
      scanTimer = null;
      scanAndInject();
    }, 450);
  }

  function loadPrefsAndStart() {
    const start = () => {
      scanAndInject();
      const observer = new MutationObserver(() => {
        scheduleScan();
      });
      observer.observe(document.body || document.documentElement, {
        childList: true,
        subtree: true,
      });

      document.addEventListener("click", () => closeAllMenus());

      // Periodic lightweight check for SPA route changes & theme switches
      setInterval(() => {
        if (document.visibilityState === "visible") {
          scanAndInject();
        }
      }, 3000);
    };

    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get([PREFS_KEY], (res) => {
        if (res && res[PREFS_KEY]) {
          prefs = Object.assign({}, Cleaner.DEFAULT_USER_PREFS, res[PREFS_KEY]);
        }
        start();
      });

      if (chrome.storage.onChanged) {
        chrome.storage.onChanged.addListener((changes, area) => {
          if (area === "local" && changes[PREFS_KEY]) {
            prefs = Object.assign(
              {},
              Cleaner.DEFAULT_USER_PREFS,
              changes[PREFS_KEY].newValue || {},
            );
            refreshAllBars();
            if (prefs.showPageButton) scanAndInject();
          }
        });
      }
    } else {
      start();
    }
  }

  loadPrefsAndStart();
})();
