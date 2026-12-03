/**
 * PayForGPT AI Clean Copy — Zero-Dependency Core Cleaner Engine
 * Dual UMD module: works in browser (content scripts & popup) and Node.js (CommonJS / ESM import).
 * Ported & extended from payforgpt.com/tools/chatgpt-markdown.
 */
(function (root, factory) {
  const exportsObj = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = exportsObj;
  }
  if (root) {
    root.PayForGPTCleaner = exportsObj;
  }
})(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const DEFAULT_CLEAN_OPTIONS = Object.freeze({
    stripThinkingTags: true,
    removeCitations: true,
    normalizeLatex: true,
    collapseBlankLines: true,
    trimTrailingSpaces: true,
    cjkSpacing: false,
    removeEmoji: false,
    stripHorizontalRules: false,
  });

  const DEFAULT_USER_PREFS = Object.freeze({
    lang: "zh-CN",
    showPageButton: true,
    defaultFormat: "word", // "word" | "wechat" | "markdown" | "plain"
    stripThinkingTags: true,
    removeCitations: true,
    normalizeLatex: true,
    collapseBlankLines: true,
    trimTrailingSpaces: true,
    cjkSpacing: false,
    removeEmoji: false,
    stripHorizontalRules: false,
  });

  const SAMPLE_AI_INPUT = `<think>
先整理用户关心的多模型复制痛点：DeepSeek 思考标签、ChatGPT 联网引用标记，以及 Claude / Gemini 的公式与表格排版。
</think>

## AI 回答整理与排版示例（ChatGPT / DeepSeek / Claude / Gemini） 🚀

在日常整理 ChatGPT、DeepSeek、Claude 或 Gemini 输出到 Word 或微信公众号时，常会遇到几类格式问题【4:0†source】：

1. **推理过程与引用标记残留**：DeepSeek 等推理模型常带有 \`<think>\` 思考块；联网模式还会混入 \`[1]\` 编号 [1]、括号外链 ([openai.com](https://openai.com/?utm_source=chatgpt.com)) 以及内部标记 turn0search3。
2. **数学公式定界符与星号误伤**：行内公式 \\( E = mc^2 \\)、$a*b*c$ 与 $x_1 + x_2$ 在直接转换富文本时容易被误判为斜体，块级公式也常需转为 \`$$\`。

\\[
\\text{总耗时} = \\sum_{i=1}^{n} t_i + \\Delta t
\\]

---

### 常见平台粘贴对比表

| 目标平台 | 直接粘贴痛点 | 清洗后建议格式 |
| --- | --- | --- |
| Microsoft Word / WPS | Markdown 符号原样显示 ✅ | Word 富文本 |
| 微信公众号编辑器 | 代码块与表格样式丢失 | 公众号 HTML |
| Notion / Obsidian | 引用标记、思考标签和公式报错 [2] | Clean Markdown |

> 提示：代码块内的内容（例如 \`const arr = items[1]\`、\`<think>示例</think>\` 与 \`\\(x\\)\`）在清洗时会被保留，不会被误删。

\`\`\`ts
// 代码块内的 [1]、<think> 和 \\(a\\) 保持原样
const note = "示例索引 [1]，思考标签 <think>demo</think>，公式 \\(a+b\\)";
\`\`\`
`;

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function createPlaceholderBase(source, label) {
    let token = `__PFG_${label}_`;
    while (source.includes(token)) {
      token = `_${token}`;
    }
    return token;
  }

  function protectCodeSegments(input) {
    const blockPrefix = createPlaceholderBase(input, "CODE_BLOCK");
    const inlinePrefix = createPlaceholderBase(input, "INLINE_CODE");
    const blocks = [];
    const inlines = [];

    const lines = input.split("\n");
    const outLines = [];
    let inFence = false;
    let fenceMarker = "";
    let fenceBuffer = [];

    for (const line of lines) {
      if (!inFence) {
        const openMatch = line.match(/^[ \t]*(`{3,}|~{3,})(.*)$/);
        if (openMatch) {
          inFence = true;
          fenceMarker = openMatch[1];
          fenceBuffer = [line];
          continue;
        }
        outLines.push(line);
      } else {
        fenceBuffer.push(line);
        const closeChar = fenceMarker[0];
        const closeRe = new RegExp(`^[ \\t]*${closeChar}{${fenceMarker.length},}[ \\t]*$`);
        if (closeRe.test(line)) {
          const index = blocks.length;
          blocks.push(fenceBuffer.join("\n"));
          outLines.push(`${blockPrefix}${index}__`);
          inFence = false;
          fenceMarker = "";
          fenceBuffer = [];
        }
      }
    }

    if (inFence && fenceBuffer.length > 0) {
      const index = blocks.length;
      blocks.push(fenceBuffer.join("\n"));
      outLines.push(`${blockPrefix}${index}__`);
    }

    let masked = outLines.join("\n");
    masked = masked.replace(/(`+)([^`\n]+?)\1/g, (full) => {
      const index = inlines.length;
      inlines.push(full);
      return `${inlinePrefix}${index}__`;
    });

    const blockRe = new RegExp(`${escapeRegExp(blockPrefix)}(\\d+)__`, "g");
    const inlineRe = new RegExp(`${escapeRegExp(inlinePrefix)}(\\d+)__`, "g");

    return {
      masked,
      restore(text) {
        return text
          .replace(inlineRe, (_, i) => inlines[Number(i)] ?? "")
          .replace(blockRe, (_, i) => blocks[Number(i)] ?? "");
      },
    };
  }

  function replaceCitationWithContextSpace(text, pattern) {
    return text.replace(pattern, (match, offset, full) => {
      const hasLeadingSpace = /^[ \t]/.test(match);
      const hasTrailingSpace = /[ \t]$/.test(match);
      if (!hasLeadingSpace || !hasTrailingSpace) {
        return "";
      }
      const prevChar = offset > 0 ? full[offset - 1] : "";
      const nextChar = full[offset + match.length] ?? "";
      if (/[A-Za-z0-9]/.test(prevChar) && /[A-Za-z0-9]/.test(nextChar)) {
        return " ";
      }
      return "";
    });
  }

  function stripThinkingBlocks(text) {
    // Remove block-level <think>...</think> and <thinking>...</thinking> sections cleanly.
    let result = text.replace(
      /^[ \t]*<(think|thinking)(?:\s[^>\n]*)?>[\s\S]*?<\/\1>[ \t]*\n?/gim,
      "",
    );
    // Remove any remaining inline <think>...</think> or <thinking>...</thinking> spans.
    result = replaceCitationWithContextSpace(
      result,
      /[ \t]*<(think|thinking)(?:\s[^>\n]*)?>[\s\S]*?<\/\1>[ \t]*/gi,
    );
    // Collapse leftover leading blank lines caused by removed top-level thinking blocks.
    return result.replace(/^(?:[ \t]*\n)+/, "");
  }

  function removeCitationMarkers(text) {
    let result = text;

    // Remove ChatGPT private-use citation wrappers and internal search/turn tokens.
    result = result.replace(/[\uE200-\uE20F]+(?:cite[\uE200-\uE20F\w]*)?/g, "");
    result = replaceCitationWithContextSpace(result, /[ \t]*\bcite[ \t]*turn\d+[a-z]+\d+\b[ \t]*/gi);
    result = replaceCitationWithContextSpace(
      result,
      /[ \t]*\bturn\d+(?:search|news|fetch|image|view)\d+\b[ \t]*/gi,
    );

    // Remove bracketed dagger citations such as 【4:0†source】 or 【12†来源】.
    result = replaceCitationWithContextSpace(result, /[ \t]*【[^】\n]*†[^】\n]*】[ \t]*/g);

    // Remove parenthesized trailing citation links such as ([source](https://...)) or （[来源](https://...)）.
    result = replaceCitationWithContextSpace(
      result,
      /[ \t]*[(（]\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)[)）][ \t]*/g,
    );

    // Remove numeric bracket citations such as [1], [2], [1, 2], [1-3] not followed by ( or :.
    result = replaceCitationWithContextSpace(
      result,
      /[ \t]*(?<![!\[])\[(?:\d+(?:\s*[-–—,，]\s*\d+)*)\](?!\s*[:(])[ \t]*/g,
    );

    // Clean up stray horizontal spaces before punctuation left by removed citations.
    result = result.replace(/([^\s])[ \t]+([，。；：！？、,.;:!?])/g, "$1$2");

    // Collapse repeated inline spaces inside lines (without altering leading indentation).
    result = result.replace(/^([ \t]*)(.*)$/gm, (_, indent, body) => {
      return indent + body.replace(/ {2,}/g, " ");
    });

    return result;
  }

  function normalizeLatexDelimiters(text) {
    // Convert display math \[ ... \] -> $$ ... $$
    let result = text.replace(/\\\[([\s\S]*?)\\\]/g, (_, inner) => {
      const trimmed = inner.trim();
      if (!trimmed) return "";
      return inner.includes("\n") ? `$$\n${trimmed}\n$$` : `$$${trimmed}$$`;
    });

    // Convert inline math \( ... \) -> $ ... $
    result = result.replace(/\\\(([\s\S]*?)\\\)/g, (_, inner) => {
      const trimmed = inner.trim();
      return trimmed ? `$${trimmed}$` : "";
    });

    return result;
  }

  function stripHorizontalRuleLines(text) {
    return text.replace(/^[ \t]*(?:-{3,}|\*{3,}|_{3,})[ \t]*$/gm, "");
  }

  function removeEmojiCharacters(text) {
    let result = text.replace(
      /[0-9#*]\uFE0F?\u20E3|\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/gu,
      "",
    );
    result = result.replace(/^(#{1,6}|[-*+]|\d+\.)[ \t]{2,}/gm, "$1 ");
    result = result.replace(/([^\s])[ \t]{2,}([^\s])/g, "$1 $2");
    return result;
  }

  function applyCjkSpacingAndPunctuation(text) {
    // Protect markdown link/image URL targets so we never insert spaces inside URLs.
    const urlPrefix = createPlaceholderBase(text, "MD_URL");
    const urls = [];
    let result = text.replace(/\]\(([^)\s]+)\)/g, (_, url) => {
      const index = urls.length;
      urls.push(url);
      return `](${urlPrefix}${index}__)`;
    });

    // Protect math expressions ($...$ / $$...$$) so we never insert spaces inside LaTeX commands.
    const mathPrefix = createPlaceholderBase(result, "CJK_MATH");
    const maths = [];
    result = result.replace(
      /\$\$[\s\S]+?\$\$|(?<!\\)\$(?!\s)(?:\\\$|[^$\n])+?(?<!\s)(?<!\\)\$(?![0-9])/g,
      (match) => {
        const index = maths.length;
        maths.push(match);
        return `${mathPrefix}${index}__`;
      },
    );

    // Remove accidental spaces directly adjacent to full-width CJK punctuation.
    result = result.replace(/[ \t]+([，。！？；：、）】》」』”])/g, "$1");
    result = result.replace(/([（【《「『“])[ \t]+/g, "$1");
    result = result.replace(/([，。！？；：、])[ \t]+(?=[\u4e00-\u9fff\u3400-\u4dbf])/g, "$1");

    // Convert isolated half-width punctuation sandwiched directly between CJK characters.
    result = result.replace(
      /([\u4e00-\u9fff\u3400-\u4dbf])[,;!?]([\u4e00-\u9fff\u3400-\u4dbf])/g,
      (_, left, right, offset, full) => {
        const ch = full[offset + 1];
        const map = { ",": "，", ";": "；", "!": "！", "?": "？" };
        return `${left}${map[ch] ?? ch}${right}`;
      },
    );

    // Add a space between CJK characters and Latin letters / digits.
    result = result.replace(/([\u4e00-\u9fff\u3400-\u4dbf])([A-Za-z0-9])/g, "$1 $2");
    result = result.replace(/([A-Za-z0-9])([\u4e00-\u9fff\u3400-\u4dbf])/g, "$1 $2");

    const mathRe = new RegExp(`${escapeRegExp(mathPrefix)}(\\d+)__`, "g");
    result = result.replace(mathRe, (_, i) => maths[Number(i)] ?? "");

    const urlRe = new RegExp(`${escapeRegExp(urlPrefix)}(\\d+)__`, "g");
    result = result.replace(urlRe, (_, i) => urls[Number(i)] ?? "");
    return result;
  }

  function cleanMarkdown(input, partialOptions) {
    if (typeof input !== "string") return "";
    const options = Object.assign({}, DEFAULT_CLEAN_OPTIONS, partialOptions || {});
    const normalized = input.replace(/\r\n?/g, "\n");
    if (!normalized.trim()) return "";

    const protectedSegs = protectCodeSegments(normalized);
    let text = protectedSegs.masked;

    if (options.stripThinkingTags) {
      text = stripThinkingBlocks(text);
    }
    if (options.removeCitations) {
      text = removeCitationMarkers(text);
    }
    if (options.normalizeLatex) {
      text = normalizeLatexDelimiters(text);
    }
    if (options.stripHorizontalRules) {
      text = stripHorizontalRuleLines(text);
    }
    if (options.removeEmoji) {
      text = removeEmojiCharacters(text);
    }
    if (options.cjkSpacing) {
      text = applyCjkSpacingAndPunctuation(text);
    }
    if (options.trimTrailingSpaces) {
      text = text.replace(/[ \t]+$/gm, "");
    }

    let restored = protectedSegs.restore(text);

    if (options.collapseBlankLines) {
      restored = restored.replace(/\n{3,}/g, "\n\n").replace(/^\n+|\n+$/g, "");
    } else {
      restored = restored.replace(/^\n+|\n+$/g, "");
    }

    return restored;
  }

  function markdownToPlainText(markdown) {
    if (typeof markdown !== "string") return "";
    const normalized = markdown.replace(/\r\n?/g, "\n").trim();
    if (!normalized) return "";

    const lines = normalized.split("\n");
    const out = [];
    let inFence = false;
    let fenceMarker = "";
    let inDisplayMath = false;

    for (const line of lines) {
      if (!inFence) {
        const openMatch = line.match(/^[ \t]*(`{3,}|~{3,})(.*)$/);
        if (openMatch) {
          inFence = true;
          fenceMarker = openMatch[1];
          continue;
        }
      } else {
        const closeChar = fenceMarker[0];
        const closeRe = new RegExp(`^[ \\t]*${closeChar}{${fenceMarker.length},}[ \\t]*$`);
        if (closeRe.test(line)) {
          inFence = false;
          fenceMarker = "";
          continue;
        }
        out.push(line);
        continue;
      }

      // Preserve multi-line display math blocks ($$ ... $$) verbatim so `*` / `_` inside formulas are untouched.
      if (/^[ \t]*\$\$[ \t]*$/.test(line)) {
        inDisplayMath = !inDisplayMath;
        out.push(line.trim());
        continue;
      }
      if (inDisplayMath) {
        out.push(line.replace(/[ \t]+$/g, ""));
        continue;
      }

      // Drop GFM table alignment separator lines.
      if (/^\s*\|?(?:\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?\s*$/.test(line)) {
        continue;
      }

      // Drop standalone horizontal rules.
      if (/^[ \t]*(?:-{3,}|\*{3,}|_{3,})[ \t]*$/.test(line)) {
        out.push("");
        continue;
      }

      let plain = line;

      // Strip blockquote prefixes.
      plain = plain.replace(/^[ \t]*(?:>[ \t]?)+/, "");

      // Strip heading hashes.
      plain = plain.replace(/^[ \t]*#{1,6}[ \t]+(.+?)[ \t]*#*$/, "$1");

      // Convert unordered list markers to "• ".
      plain = plain.replace(/^([ \t]*)[-*+][ \t]+/, "$1• ");

      // Format table rows cleanly: "| a | b |" -> "a | b"
      if (/^\s*\|.*\|\s*$/.test(plain)) {
        plain = plain
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((cell) => cell.trim())
          .join(" | ");
      }

      // Images & links -> "text (url)"
      plain = plain.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, url) =>
        alt.trim() ? `${alt.trim()} (${url})` : url,
      );
      plain = plain.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, "$1 ($2)");

      // Inline code -> code
      plain = plain.replace(/`([^`]+)`/g, "$1");

      // Protect inline/display math expressions ($...$ / $$...$$) before stripping emphasis markers
      const mathPlaceholders = [];
      plain = plain.replace(
        /\$\$[^\n]+?\$\$|(?<!\\)\$(?!\s)(?:\\\$|[^$\n])+?(?<!\s)(?<!\\)\$(?![0-9])/g,
        (match) => {
          const idx = mathPlaceholders.length;
          mathPlaceholders.push(match);
          return `\u0000MATH${idx}\u0000`;
        },
      );

      // Bold, strikethrough, italic
      plain = plain.replace(/(\*\*|__)(.+?)\1/g, "$2");
      plain = plain.replace(/~~(.+?)~~/g, "$1");
      plain = plain.replace(/(^|[^\\*])\*(?!\s)([^*\n]+?)(?<!\s)\*/g, "$1$2");
      plain = plain.replace(/(^|[^A-Za-z0-9_])_([^_\n]+?)_(?![A-Za-z0-9_])/g, "$1$2");

      if (mathPlaceholders.length > 0) {
        plain = plain.replace(/\u0000MATH(\d+)\u0000/g, (_, idx) => mathPlaceholders[Number(idx)] ?? "");
      }

      out.push(plain.replace(/[ \t]+$/g, ""));
    }

    return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeLinkUrl(rawUrl) {
    const trimmed = String(rawUrl || "").trim();
    if (!trimmed) return null;
    if (/^(?:https?:\/\/|mailto:)/i.test(trimmed)) {
      return trimmed;
    }
    return null;
  }

  function createDelimiterFreePlaceholderPrefix(source) {
    let prefix = "\uE000PFGM";
    while (source.includes(prefix)) {
      prefix = `\uE000${prefix}`;
    }
    return prefix;
  }

  function restoreMathInTokens(tokens, mathRe, mathSpans) {
    if (mathSpans.length === 0) return tokens;
    const restoreText = (value) =>
      value.replace(mathRe, (_, idx) => mathSpans[Number(idx)] ?? "");

    return tokens.map((token) => {
      switch (token.type) {
        case "text":
          return { type: "text", text: restoreText(token.text) };
        case "link":
          return Object.assign({}, token, { text: restoreText(token.text) });
        case "strong":
        case "em":
        case "del":
          return Object.assign({}, token, {
            children: restoreMathInTokens(token.children, mathRe, mathSpans),
          });
        case "code":
        default:
          return token;
      }
    });
  }

  function parseInlineTokensInternal(text) {
    const tokens = [];
    let remaining = text;
    let prevChar = "";

    while (remaining.length > 0) {
      // 1. Inline code
      const codeMatch = remaining.match(/^`([^`\n]+)`/);
      if (codeMatch) {
        tokens.push({ type: "code", text: codeMatch[1] });
        prevChar = "`";
        remaining = remaining.slice(codeMatch[0].length);
        continue;
      }

      // 2. Markdown image ![alt](url) -> safe plain/link representation
      const imageMatch = remaining.match(/^!\[([^\]]*)\]\(([^)\s]+)\)/);
      if (imageMatch) {
        const safeUrl = sanitizeLinkUrl(imageMatch[2]);
        const label = imageMatch[1].trim() || "图片";
        tokens.push({ type: "link", text: `[图片: ${label}]`, href: safeUrl });
        prevChar = ")";
        remaining = remaining.slice(imageMatch[0].length);
        continue;
      }

      // 3. Markdown link [label](url)
      const linkMatch = remaining.match(/^\[([^\]\n]+)\]\(([^)\s]+)\)/);
      if (linkMatch) {
        tokens.push({
          type: "link",
          text: linkMatch[1],
          href: sanitizeLinkUrl(linkMatch[2]),
        });
        prevChar = ")";
        remaining = remaining.slice(linkMatch[0].length);
        continue;
      }

      // 4. Strong **...** or __...__
      const strongMatch = remaining.match(/^(\*\*|__)([^\n]+?)\1/);
      if (strongMatch) {
        tokens.push({ type: "strong", children: parseInlineTokensInternal(strongMatch[2]) });
        prevChar = strongMatch[1][0];
        remaining = remaining.slice(strongMatch[0].length);
        continue;
      }

      // 5. Strikethrough ~~...~~
      const delMatch = remaining.match(/^~~([^\n]+?)~~/);
      if (delMatch) {
        tokens.push({ type: "del", children: parseInlineTokensInternal(delMatch[1]) });
        prevChar = "~";
        remaining = remaining.slice(delMatch[0].length);
        continue;
      }

      // 6. Emphasis *...*
      const emStarMatch = remaining.match(/^\*(?!\s)([^*\n]+?)(?<!\s)\*/);
      if (emStarMatch) {
        tokens.push({ type: "em", children: parseInlineTokensInternal(emStarMatch[1]) });
        prevChar = "*";
        remaining = remaining.slice(emStarMatch[0].length);
        continue;
      }

      // 6b. Emphasis _..._ (only when not inside identifiers such as foo_bar_baz)
      if (!/[A-Za-z0-9_]/.test(prevChar)) {
        const emUnderscoreMatch = remaining.match(/^_(?!\s)([^_\n]+?)(?<!\s)_(?![A-Za-z0-9_])/);
        if (emUnderscoreMatch) {
          tokens.push({ type: "em", children: parseInlineTokensInternal(emUnderscoreMatch[1]) });
          prevChar = "_";
          remaining = remaining.slice(emUnderscoreMatch[0].length);
          continue;
        }
      }

      // 7. Plain text until next potential delimiter
      const nextDelimiter = remaining.slice(1).search(/[`[!*_~]/);
      if (nextDelimiter === -1) {
        tokens.push({ type: "text", text: remaining });
        break;
      }

      const chunkEnd = nextDelimiter + 1;
      const chunk = remaining.slice(0, chunkEnd);
      tokens.push({ type: "text", text: chunk });
      prevChar = chunk[chunk.length - 1] ?? "";
      remaining = remaining.slice(chunkEnd);
    }

    return tokens;
  }

  function parseInlineTokens(text) {
    const mathSpans = [];
    const prefix = createDelimiterFreePlaceholderPrefix(text);
    const masked = text.replace(
      /(`+)([^`\n]+?)\1|(\$\$[\s\S]+?\$\$|(?<!\\)\$(?!\s)(?:\\\$|[^$\n])+?(?<!\s)(?<!\\)\$(?![0-9]))/g,
      (full, codeTicks, _codeBody, mathExpr) => {
        if (codeTicks) return full;
        if (mathExpr) {
          const index = mathSpans.length;
          mathSpans.push(mathExpr);
          return `${prefix}${index}\uE001`;
        }
        return full;
      },
    );

    const tokens = parseInlineTokensInternal(masked);
    if (mathSpans.length === 0) return tokens;

    const mathRe = new RegExp(`${escapeRegExp(prefix)}(\\d+)\uE001`, "g");
    return restoreMathInTokens(tokens, mathRe, mathSpans);
  }

  function isTableSeparatorLine(line) {
    return /^\s*\|?(?:\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?\s*$/.test(line);
  }

  function splitTableRow(line) {
    let trimmed = line.trim();
    if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
    if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);

    const cells = [];
    let current = "";
    for (let i = 0; i < trimmed.length; i++) {
      const ch = trimmed[i];
      if (ch === "\\" && trimmed[i + 1] === "|") {
        current += "|";
        i++;
        continue;
      }
      if (ch === "|") {
        cells.push(current.trim());
        current = "";
        continue;
      }
      current += ch;
    }
    cells.push(current.trim());
    return cells;
  }

  function parseMarkdownBlocks(markdown) {
    const normalized = String(markdown || "").replace(/\r\n?/g, "\n").trim();
    if (!normalized) return [];

    const lines = normalized.split("\n");
    const blocks = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      if (!line.trim()) {
        i++;
        continue;
      }

      // 1. Fenced code block
      const fenceMatch = line.match(/^[ \t]*(`{3,}|~{3,})(.*)$/);
      if (fenceMatch) {
        const marker = fenceMatch[1];
        const lang = fenceMatch[2].trim();
        const closeRe = new RegExp(`^[ \\t]*${marker[0]}{${marker.length},}[ \\t]*$`);
        const codeLines = [];
        i++;
        while (i < lines.length && !closeRe.test(lines[i])) {
          codeLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) i++;
        blocks.push({ type: "code", lang, code: codeLines.join("\n") });
        continue;
      }

      // 2. Horizontal rule
      if (/^[ \t]*(?:-{3,}|\*{3,}|_{3,})[ \t]*$/.test(line)) {
        blocks.push({ type: "hr" });
        i++;
        continue;
      }

      // 3. ATX heading
      const headingMatch = line.match(/^[ \t]*(#{1,6})[ \t]+(.+?)[ \t]*#*$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        blocks.push({ type: "heading", level, tokens: parseInlineTokens(headingMatch[2]) });
        i++;
        continue;
      }

      // 4. GFM Table (header row + separator row)
      if (line.includes("|") && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
        const headerCells = splitTableRow(line).map((cell) => parseInlineTokens(cell));
        i += 2;
        const bodyRows = [];
        while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
          const rawCells = splitTableRow(lines[i]);
          const normalizedCells = headerCells.map((_, colIndex) =>
            parseInlineTokens(rawCells[colIndex] ?? ""),
          );
          bodyRows.push(normalizedCells);
          i++;
        }
        blocks.push({ type: "table", headers: headerCells, rows: bodyRows });
        continue;
      }

      // 5. Blockquote
      if (/^[ \t]*>/.test(line)) {
        const quoteLines = [];
        while (i < lines.length && /^[ \t]*>/.test(lines[i])) {
          const stripped = lines[i].replace(/^[ \t]*(?:>[ \t]?)+/, "");
          quoteLines.push(parseInlineTokens(stripped));
          i++;
        }
        blocks.push({ type: "blockquote", lines: quoteLines });
        continue;
      }

      // 6. Lists (ordered or unordered)
      const ulMatch = line.match(/^[ \t]*[-*+][ \t]+(.*)$/);
      const olMatch = line.match(/^[ \t]*\d+\.[ \t]+(.*)$/);
      if (ulMatch || olMatch) {
        const ordered = Boolean(olMatch);
        const itemPattern = ordered ? /^[ \t]*\d+\.[ \t]+(.*)$/ : /^[ \t]*[-*+][ \t]+(.*)$/;
        const items = [];
        while (i < lines.length) {
          const match = lines[i].match(itemPattern);
          if (!match) break;
          items.push(parseInlineTokens(match[1]));
          i++;
        }
        blocks.push({ type: "list", ordered, items });
        continue;
      }

      // 7. Paragraph (collect contiguous non-special lines)
      const paraLines = [];
      while (i < lines.length) {
        const cur = lines[i];
        if (!cur.trim()) break;
        if (
          /^[ \t]*(`{3,}|~{3,})/.test(cur) ||
          /^[ \t]*(?:-{3,}|\*{3,}|_{3,})[ \t]*$/.test(cur) ||
          /^[ \t]*#{1,6}[ \t]+/.test(cur) ||
          /^[ \t]*>/.test(cur) ||
          /^[ \t]*[-*+][ \t]+/.test(cur) ||
          /^[ \t]*\d+\.[ \t]+/.test(cur) ||
          (cur.includes("|") && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1]))
        ) {
          break;
        }
        paraLines.push(cur);
        i++;
      }
      blocks.push({ type: "paragraph", tokens: parseInlineTokens(paraLines.join("\n")) });
    }

    return blocks;
  }

  const RICH_THEMES = {
    word: {
      wrapperTag: "div",
      wrapperStyle:
        "font-family:'Calibri','Microsoft YaHei','PingFang SC',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:15px;line-height:1.7;color:#1f2937;",
      headings: {
        1: "font-size:22px;line-height:1.35;font-weight:700;color:#0f172a;margin:20px 0 10px;",
        2: "font-size:18px;line-height:1.4;font-weight:700;color:#0f172a;margin:16px 0 8px;padding-bottom:4px;border-bottom:1px solid #e2e8f0;",
        3: "font-size:16px;line-height:1.45;font-weight:700;color:#111827;margin:14px 0 6px;",
        4: "font-size:15px;line-height:1.5;font-weight:700;color:#111827;margin:12px 0 6px;",
        5: "font-size:14px;line-height:1.5;font-weight:700;color:#1f2937;margin:10px 0 4px;",
        6: "font-size:14px;line-height:1.5;font-weight:600;color:#374151;margin:10px 0 4px;",
      },
      paragraph: "margin:0 0 11px;line-height:1.7;color:#1f2937;",
      strong: "font-weight:700;color:#0f172a;",
      em: "font-style:italic;color:#1f2937;",
      del: "text-decoration:line-through;color:#64748b;",
      inlineCode:
        "background-color:#f1f5f9;color:#0f172a;padding:1px 5px;border:1px solid #e2e8f0;border-radius:3px;font-family:Consolas,Menlo,Monaco,ui-monospace,monospace;font-size:0.9em;",
      link: "color:#047857;text-decoration:underline;",
      codePre:
        "background-color:#f3f4f6;border:1px solid #d1d5db;border-radius:4px;padding:10px 12px;margin:12px 0;overflow-x:auto;font-family:Consolas,Menlo,Monaco,ui-monospace,monospace;font-size:13px;line-height:1.55;color:#111827;white-space:pre-wrap;",
      codeInner: "font-family:inherit;color:#111827;",
      blockquote:
        "border-left:3px solid #64748b;background-color:#f8fafc;padding:9px 14px;margin:12px 0;color:#334155;",
      blockquotePara: "margin:0 0 6px;line-height:1.65;color:#334155;",
      ul: "margin:0 0 12px;padding-left:22px;list-style-type:disc;color:#1f2937;",
      ol: "margin:0 0 12px;padding-left:22px;list-style-type:decimal;color:#1f2937;",
      li: "margin:4px 0;line-height:1.65;",
      table:
        "border-collapse:collapse;width:100%;margin:12px 0;font-size:14px;border:1px solid #cbd5e1;",
      th: "border:1px solid #cbd5e1;background-color:#f1f5f9;padding:8px 10px;text-align:left;font-weight:700;color:#0f172a;",
      td: "border:1px solid #cbd5e1;padding:8px 10px;text-align:left;color:#1f2937;",
      hr: "border:none;border-top:1px solid #cbd5e1;margin:16px 0;",
    },
    wechat: {
      wrapperTag: "section",
      wrapperStyle:
        "font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;font-size:15px;line-height:1.75;color:#2c3e50;letter-spacing:0.02em;word-break:break-word;",
      headings: {
        1: "font-size:21px;line-height:1.4;font-weight:700;color:#065f46;margin:22px 0 12px;padding-bottom:6px;border-bottom:2px solid #047857;",
        2: "font-size:18px;line-height:1.45;font-weight:700;color:#065f46;margin:20px 0 10px;padding-left:10px;border-left:4px solid #047857;",
        3: "font-size:16px;line-height:1.5;font-weight:700;color:#047857;margin:16px 0 8px;",
        4: "font-size:15px;line-height:1.55;font-weight:700;color:#065f46;margin:14px 0 6px;",
        5: "font-size:14px;line-height:1.6;font-weight:700;color:#1f2937;margin:12px 0 6px;",
        6: "font-size:14px;line-height:1.6;font-weight:600;color:#374151;margin:12px 0 6px;",
      },
      paragraph: "margin:0 0 14px;line-height:1.75;color:#2c3e50;font-size:15px;",
      strong: "font-weight:700;color:#065f46;",
      em: "font-style:italic;color:#374151;",
      del: "text-decoration:line-through;color:#6b7280;",
      inlineCode:
        "background-color:#ecfdf5;color:#065f46;padding:2px 6px;border-radius:4px;font-family:Menlo,Monaco,Consolas,ui-monospace,monospace;font-size:0.88em;",
      link: "color:#047857;text-decoration:underline;",
      codePre:
        "background-color:#f6f8fa;border:1px solid #d1fae5;border-radius:8px;padding:12px 14px;margin:14px 0;overflow-x:auto;font-family:Menlo,Monaco,Consolas,ui-monospace,monospace;font-size:13px;line-height:1.6;color:#111827;white-space:pre;",
      codeInner: "font-family:inherit;color:#111827;",
      blockquote:
        "border-left:4px solid #047857;background-color:#ecfdf5;border-radius:0 6px 6px 0;padding:12px 14px;margin:14px 0;color:#065f46;",
      blockquotePara: "margin:0 0 6px;line-height:1.75;color:#065f46;font-size:14px;",
      ul: "margin:0 0 14px;padding-left:22px;list-style-type:disc;color:#2c3e50;",
      ol: "margin:0 0 14px;padding-left:22px;list-style-type:decimal;color:#2c3e50;",
      li: "margin:5px 0;line-height:1.75;font-size:15px;",
      table:
        "border-collapse:collapse;width:100%;margin:14px 0;font-size:14px;border:1px solid #a7f3d0;",
      th: "border:1px solid #a7f3d0;background-color:#ecfdf5;padding:9px 10px;text-align:left;font-weight:700;color:#065f46;",
      td: "border:1px solid #d1d5db;padding:9px 10px;text-align:left;color:#2c3e50;",
      hr: "border:none;border-top:1px solid #a7f3d0;margin:18px 0;",
    },
  };

  function renderInlineHtml(tokens, palette) {
    return tokens
      .map((token) => {
        switch (token.type) {
          case "text":
            return escapeHtml(token.text).replace(/\n/g, "<br />");
          case "strong":
            return `<strong style="${palette.strong}">${renderInlineHtml(token.children, palette)}</strong>`;
          case "em":
            return `<em style="${palette.em}">${renderInlineHtml(token.children, palette)}</em>`;
          case "del":
            return `<del style="${palette.del}">${renderInlineHtml(token.children, palette)}</del>`;
          case "code":
            return `<code style="${palette.inlineCode}">${escapeHtml(token.text)}</code>`;
          case "link": {
            const safeText = escapeHtml(token.text);
            if (!token.href) return safeText;
            return `<a href="${escapeHtml(token.href)}" target="_blank" rel="noopener noreferrer" style="${palette.link}">${safeText}</a>`;
          }
          default:
            return "";
        }
      })
      .join("");
  }

  function markdownToRichHtml(markdown, theme) {
    const blocks = parseMarkdownBlocks(markdown);
    if (blocks.length === 0) return "";
    const palette = theme === "wechat" ? RICH_THEMES.wechat : RICH_THEMES.word;

    const htmlParts = blocks.map((block) => {
      switch (block.type) {
        case "heading": {
          const tag = `h${block.level}`;
          const style = palette.headings[block.level] || palette.headings[3];
          return `<${tag} style="${style}">${renderInlineHtml(block.tokens, palette)}</${tag}>`;
        }
        case "paragraph":
          return `<p style="${palette.paragraph}">${renderInlineHtml(block.tokens, palette)}</p>`;
        case "code":
          return `<pre style="${palette.codePre}"><code style="${palette.codeInner}">${escapeHtml(block.code)}</code></pre>`;
        case "blockquote": {
          const inner = block.lines
            .map((tokens, idx) => {
              const style =
                idx === block.lines.length - 1
                  ? palette.blockquotePara.replace(/margin:0 0 \d+px;/, "margin:0;")
                  : palette.blockquotePara;
              return `<p style="${style}">${renderInlineHtml(tokens, palette)}</p>`;
            })
            .join("");
          return `<blockquote style="${palette.blockquote}">${inner}</blockquote>`;
        }
        case "list": {
          const tag = block.ordered ? "ol" : "ul";
          const listStyle = block.ordered ? palette.ol : palette.ul;
          const itemsHtml = block.items
            .map((tokens) => `<li style="${palette.li}">${renderInlineHtml(tokens, palette)}</li>`)
            .join("");
          return `<${tag} style="${listStyle}">${itemsHtml}</${tag}>`;
        }
        case "table": {
          const thHtml = block.headers
            .map((tokens) => `<th style="${palette.th}">${renderInlineHtml(tokens, palette)}</th>`)
            .join("");
          const trHtml = block.rows
            .map((row) => {
              const tds = row
                .map((tokens) => `<td style="${palette.td}">${renderInlineHtml(tokens, palette)}</td>`)
                .join("");
              return `<tr>${tds}</tr>`;
            })
            .join("");
          return `<table style="${palette.table}"><thead><tr>${thHtml}</tr></thead><tbody>${trHtml}</tbody></table>`;
        }
        case "hr":
          return `<hr style="${palette.hr}" />`;
        default:
          return "";
      }
    });

    const wrap = palette.wrapperTag;
    return `<${wrap} style="${palette.wrapperStyle}">${htmlParts.join("")}</${wrap}>`;
  }

  function computeTextStats(text) {
    const trimmed = String(text || "").trim();
    if (!trimmed) {
      return {
        charCount: 0,
        wordCount: 0,
        cjkCount: 0,
        latinWordCount: 0,
        paragraphCount: 0,
        readingMinutes: 0,
      };
    }

    const cjkMatches = trimmed.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g);
    const latinMatches = trimmed.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g);
    const cjkCount = cjkMatches ? cjkMatches.length : 0;
    const latinWordCount = latinMatches ? latinMatches.length : 0;
    const wordCount = cjkCount + latinWordCount;

    const paragraphs = trimmed
      .split(/\n\s*\n+/)
      .map((block) => block.trim())
      .filter(Boolean);
    const paragraphCount = paragraphs.length;
    const readingMinutes = wordCount === 0 ? 0 : Math.max(1, Math.ceil(wordCount / 350));

    return {
      charCount: trimmed.length,
      wordCount,
      cjkCount,
      latinWordCount,
      paragraphCount,
      readingMinutes,
    };
  }

  /* ============================================================================
   * DOM -> Clean Markdown Extractor (for ChatGPT / DeepSeek / Claude / Gemini)
   * ============================================================================ */

  function getElementClassString(el) {
    if (!el) return "";
    if (typeof el.className === "string") return el.className;
    if (el.getAttribute) return el.getAttribute("class") || "";
    return "";
  }

  function getAttr(el, name) {
    return el && typeof el.getAttribute === "function" ? el.getAttribute(name) : null;
  }

  function queryOne(el, selector) {
    return el && typeof el.querySelector === "function" ? el.querySelector(selector) : null;
  }

  function isMathNode(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = (el.tagName || "").toUpperCase();
    const cls = getElementClassString(el);
    if (tag === "MJX-CONTAINER" || tag === "MATH") return true;
    if (getAttr(el, "data-math") || getAttr(el, "data-latex")) return true;
    if (/\bkatex(?:-display)?\b/.test(cls)) return true;
    return false;
  }

  function extractMathTex(el) {
    const directMath = getAttr(el, "data-math") || getAttr(el, "data-latex");
    const cls = getElementClassString(el);
    const tag = (el.tagName || "").toUpperCase();
    let tex = directMath;

    if (!tex) {
      const ann = queryOne(el, 'annotation[encoding="application/x-tex"], annotation');
      if (ann && ann.textContent) {
        tex = ann.textContent;
      }
    }
    if (!tex) {
      const script = queryOne(el, 'script[type*="math/tex"]');
      if (script && script.textContent) {
        tex = script.textContent;
      }
    }
    if (!tex) return null;

    const trimmed = tex.trim();
    if (!trimmed) return null;

    const isDisplay =
      /\bkatex-display\b/.test(cls) ||
      getAttr(el, "display") === "true" ||
      getAttr(el, "display") === "block" ||
      tag === "DIV" ||
      (el.parentElement && /\bkatex-display\b/.test(getElementClassString(el.parentElement))) ||
      trimmed.includes("\n");

    return { tex: trimmed, isDisplay };
  }

  function isIgnoredUiElement(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = (el.tagName || "").toUpperCase();
    if (
      tag === "BUTTON" ||
      tag === "SVG" ||
      tag === "SCRIPT" ||
      tag === "STYLE" ||
      tag === "NOSCRIPT" ||
      tag === "TEXTAREA" ||
      tag === "INPUT" ||
      tag === "SELECT" ||
      tag === "NAV" ||
      tag === "HEADER" ||
      tag === "FOOTER"
    ) {
      return true;
    }

    if (getAttr(el, "data-pfg-clean-copy") !== null) return true;

    const cls = getElementClassString(el);
    if (/\bpfg-cc-/.test(cls)) return true;
    if (/\bsr-only\b/.test(cls)) return true;
    if (/\bkatex-html\b/.test(cls)) return true;

    // Skip ChatGPT / DeepSeek / Claude / Gemini action bars & citation pills
    const testId = getAttr(el, "data-testid") || "";
    if (/action-bar|copy|feedback|citation|source-pill|webpage-citation/i.test(testId)) {
      return true;
    }
    if (
      /\b(?:citation|footnote-pill|source-badge|code-header|copy-button|message-actions|response-footer)\b/i.test(
        cls,
      )
    ) {
      return true;
    }
    if (getAttr(el, "aria-hidden") === "true" && !isMathNode(el)) {
      return true;
    }

    return false;
  }

  function isThinkingContainer(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = (el.tagName || "").toUpperCase();
    const cls = getElementClassString(el);
    const testId = getAttr(el, "data-testid") || "";
    if (tag === "THINK" || tag === "THINKING") return true;
    if (
      /\b(?:ds-think-content|think-content|thinking-content|thought-process|reasoning-content|model-thoughts)\b/i.test(
        cls,
      )
    ) {
      return true;
    }
    if (/thinking|thought|reasoning/i.test(testId)) return true;
    if (tag === "DETAILS") {
      const summary = queryOne(el, "summary");
      const summaryText = summary ? (summary.textContent || "").trim() : "";
      if (/^(?:已深度思考|深度思考|思考过程|Thought|Thinking|Reasoning)/i.test(summaryText)) {
        return true;
      }
    }
    return false;
  }

  function extractCodeBlock(preEl) {
    const codeEl = queryOne(preEl, "code") || preEl;
    let lang = "";
    const codeCls = getElementClassString(codeEl);
    const langMatch = codeCls.match(/(?:^|\s)language-([A-Za-z0-9_+#.-]+)/i);
    if (langMatch) {
      lang = langMatch[1];
    }

    // Collect text from codeEl while excluding buttons (e.g. "Copy code" buttons embedded inside <pre>)
    const collectCodeText = (node) => {
      if (!node) return "";
      if (node.nodeType === 3) return node.nodeValue || "";
      if (node.nodeType !== 1) return "";
      const tag = (node.tagName || "").toUpperCase();
      if (tag === "BUTTON" || tag === "SVG" || getAttr(node, "data-pfg-clean-copy") !== null) {
        return "";
      }
      if (tag === "BR") return "\n";
      let acc = "";
      const children = node.childNodes || [];
      for (let i = 0; i < children.length; i++) {
        acc += collectCodeText(children[i]);
      }
      return acc;
    };

    const rawCode = collectCodeText(codeEl).replace(/\r\n?/g, "\n").replace(/\n$/, "");
    const fence = rawCode.includes("```") ? "````" : "```";
    return `\n\n${fence}${lang}\n${rawCode}\n${fence}\n\n`;
  }

  function extractTableMarkdown(tableEl) {
    const rows = [];
    const collectRows = (node) => {
      if (!node || !node.childNodes) return;
      for (let i = 0; i < node.childNodes.length; i++) {
        const child = node.childNodes[i];
        if (!child || child.nodeType !== 1) continue;
        const tag = (child.tagName || "").toUpperCase();
        if (tag === "TR") {
          const cells = [];
          for (let j = 0; j < child.childNodes.length; j++) {
            const cell = child.childNodes[j];
            if (cell && cell.nodeType === 1) {
              const cTag = (cell.tagName || "").toUpperCase();
              if (cTag === "TH" || cTag === "TD") {
                const text = serializeChildren(cell, { inTableCell: true })
                  .replace(/\s*\n+\s*/g, " ")
                  .replace(/\|/g, "\\|")
                  .trim();
                cells.push(text);
              }
            }
          }
          if (cells.length > 0) rows.push(cells);
        } else if (tag === "THEAD" || tag === "TBODY" || tag === "TFOOT") {
          collectRows(child);
        }
      }
    };

    collectRows(tableEl);
    if (rows.length === 0) return "";

    const colCount = rows.reduce((max, r) => Math.max(max, r.length), 0);
    const padRow = (r) => {
      const padded = r.slice();
      while (padded.length < colCount) padded.push("");
      return `| ${padded.join(" | ")} |`;
    };

    const header = padRow(rows[0]);
    const sep = `| ${Array(colCount).fill("---").join(" | ")} |`;
    const body = rows.slice(1).map(padRow);
    return `\n\n${[header, sep].concat(body).join("\n")}\n\n`;
  }

  function serializeList(listEl, ordered, depth) {
    const indent = "  ".repeat(depth);
    const items = [];
    let index = 1;
    const startAttr = ordered ? parseInt(getAttr(listEl, "start") || "1", 10) : 1;
    if (!Number.isNaN(startAttr) && startAttr > 0) index = startAttr;

    const children = listEl.childNodes || [];
    for (let i = 0; i < children.length; i++) {
      const li = children[i];
      if (!li || li.nodeType !== 1) continue;
      if ((li.tagName || "").toUpperCase() !== "LI") continue;

      const marker = ordered ? `${index++}. ` : "- ";
      const parts = [];
      const nestedLists = [];

      const liChildren = li.childNodes || [];
      for (let j = 0; j < liChildren.length; j++) {
        const sub = liChildren[j];
        if (sub && sub.nodeType === 1) {
          const sTag = (sub.tagName || "").toUpperCase();
          if (sTag === "UL" || sTag === "OL") {
            nestedLists.push(serializeList(sub, sTag === "OL", depth + 1));
            continue;
          }
        }
        parts.push(serializeNode(sub, { depth: depth + 1 }));
      }

      const content = parts.join("").replace(/\n{2,}/g, "\n").trim();
      let line = `${indent}${marker}${content.replace(/\n/g, `\n${indent}  `)}`;
      if (nestedLists.length > 0) {
        line += "\n" + nestedLists.join("\n");
      }
      items.push(line);
    }

    const joined = items.join("\n");
    return depth === 0 ? `\n\n${joined}\n\n` : joined;
  }

  function serializeChildren(el, ctx) {
    if (!el || !el.childNodes) return "";
    let out = "";
    for (let i = 0; i < el.childNodes.length; i++) {
      out += serializeNode(el.childNodes[i], ctx);
    }
    return out;
  }

  function serializeNode(node, ctx) {
    const context = ctx || {};
    if (!node) return "";

    if (node.nodeType === 3) {
      const val = node.nodeValue || "";
      if (!val) return "";
      return val.replace(/\u00A0/g, " ");
    }

    if (node.nodeType !== 1) return "";

    if (isIgnoredUiElement(node)) return "";

    // Thinking blocks -> wrap in <think>...</think> so cleanMarkdown respects stripThinkingTags!
    if (isThinkingContainer(node)) {
      const inner = serializeChildren(node, context).trim();
      if (!inner) return "";
      return `\n\n<think>\n${inner}\n</think>\n\n`;
    }

    // Math nodes (KaTeX / MathJax / data-math)
    if (isMathNode(node)) {
      const math = extractMathTex(node);
      if (math) {
        if (math.isDisplay && !context.inTableCell) {
          return `\n\n$$\n${math.tex}\n$$\n\n`;
        }
        return `$${math.tex}$`;
      }
    }

    const tag = (node.tagName || "").toUpperCase();

    switch (tag) {
      case "BR":
        return "\n";
      case "HR":
        return "\n\n---\n\n";
      case "H1":
      case "H2":
      case "H3":
      case "H4":
      case "H5":
      case "H6": {
        const level = Number(tag[1]);
        const text = serializeChildren(node, context).replace(/\n+/g, " ").trim();
        return text ? `\n\n${"#".repeat(level)} ${text}\n\n` : "";
      }
      case "P": {
        const text = serializeChildren(node, context).trim();
        return text ? `\n\n${text}\n\n` : "";
      }
      case "STRONG":
      case "B": {
        const text = serializeChildren(node, context);
        const trimmed = text.trim();
        if (!trimmed) return "";
        const lead = /^\s/.test(text) ? " " : "";
        const trail = /\s$/.test(text) ? " " : "";
        return `${lead}**${trimmed}**${trail}`;
      }
      case "EM":
      case "I": {
        const text = serializeChildren(node, context);
        const trimmed = text.trim();
        if (!trimmed) return "";
        const lead = /^\s/.test(text) ? " " : "";
        const trail = /\s$/.test(text) ? " " : "";
        return `${lead}*${trimmed}*${trail}`;
      }
      case "DEL":
      case "S":
      case "STRIKE": {
        const text = serializeChildren(node, context).trim();
        return text ? `~~${text}~~` : "";
      }
      case "CODE": {
        const text = (node.textContent || "").replace(/\r\n?/g, "\n");
        if (!text) return "";
        const ticks = text.includes("`") ? "``" : "`";
        return `${ticks}${text}${ticks}`;
      }
      case "PRE":
        return extractCodeBlock(node);
      case "BLOCKQUOTE": {
        const inner = serializeChildren(node, context).trim();
        if (!inner) return "";
        const quoted = inner
          .split("\n")
          .map((l) => (l.trim() ? `> ${l}` : ">"))
          .join("\n");
        return `\n\n${quoted}\n\n`;
      }
      case "UL":
        return serializeList(node, false, context.depth || 0);
      case "OL":
        return serializeList(node, true, context.depth || 0);
      case "TABLE":
        return extractTableMarkdown(node);
      case "A": {
        const label = serializeChildren(node, context).replace(/\n+/g, " ").trim();
        const href = sanitizeLinkUrl(getAttr(node, "href") || "");
        if (!label) return "";
        if (!href) return label;
        return `[${label}](${href})`;
      }
      case "IMG": {
        const alt = (getAttr(node, "alt") || "").trim();
        const src = sanitizeLinkUrl(getAttr(node, "src") || "");
        if (!src) return alt;
        return `![${alt}](${src})`;
      }
      case "DIV":
      case "SECTION":
      case "ARTICLE":
      case "MAIN": {
        const inner = serializeChildren(node, context);
        return inner;
      }
      default:
        return serializeChildren(node, context);
    }
  }

  function htmlElementToMarkdown(rootEl) {
    if (!rootEl) return "";
    const raw = serializeNode(rootEl, { depth: 0 });
    return raw
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  return {
    DEFAULT_CLEAN_OPTIONS,
    DEFAULT_USER_PREFS,
    SAMPLE_AI_INPUT,
    cleanMarkdown,
    markdownToPlainText,
    markdownToRichHtml,
    htmlElementToMarkdown,
    parseInlineTokens,
    parseMarkdownBlocks,
    escapeHtml,
    sanitizeLinkUrl,
    computeTextStats,
  };
});
