import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, "..");
const Cleaner = require(path.join(ROOT, "lib/cleaner.js"));

/* Lightweight mock DOM helper to test htmlElementToMarkdown in Node.js */
function h(tag, attrs = {}, children = []) {
  const node = {
    nodeType: 1,
    tagName: tag.toUpperCase(),
    className: attrs.class || "",
    attrs,
    childNodes: [],
    parentElement: null,
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attrs, name) ? this.attrs[name] : null;
    },
    get textContent() {
      return this.childNodes.map((c) => (c.nodeType === 3 ? c.nodeValue : c.textContent)).join("");
    },
    querySelector(sel) {
      const parts = sel.split(",").map((s) => s.trim());
      const matches = (el, s) => {
        if (s === "code") return el.tagName === "CODE";
        if (s === "summary") return el.tagName === "SUMMARY";
        if (s === "annotation") return el.tagName === "ANNOTATION";
        if (s === 'annotation[encoding="application/x-tex"]') {
          return el.tagName === "ANNOTATION" && el.getAttribute("encoding") === "application/x-tex";
        }
        if (s === 'script[type*="math/tex"]') {
          return el.tagName === "SCRIPT" && (el.getAttribute("type") || "").includes("math/tex");
        }
        return false;
      };
      const dfs = (cur) => {
        for (const child of cur.childNodes) {
          if (child.nodeType === 1) {
            if (parts.some((s) => matches(child, s))) return child;
            const found = dfs(child);
            if (found) return found;
          }
        }
        return null;
      };
      return dfs(this);
    },
  };

  for (const child of children) {
    if (typeof child === "string") {
      node.childNodes.push({ nodeType: 3, nodeValue: child, parentElement: node });
    } else if (child) {
      child.parentElement = node;
      node.childNodes.push(child);
    }
  }
  return node;
}

test("cleanMarkdown strips <think> and <thinking> blocks while preserving code blocks", () => {
  const input = [
    "<think>",
    "内部推理过程：不应该出现在最终文档中。",
    "</think>",
    "",
    "## 正式回答",
    "",
    "保留行内代码 `<think>example</think>`。",
    "",
    "```html",
    "<think>keep inside fence</think>",
    "```",
  ].join("\n");

  const out = Cleaner.cleanMarkdown(input);
  assert.ok(!out.includes("内部推理过程"));
  assert.ok(out.includes("## 正式回答"));
  assert.ok(out.includes("`<think>example</think>`"));
  assert.ok(out.includes("<think>keep inside fence</think>"));
});

test("cleanMarkdown removes ChatGPT citations (dagger, numeric, parenthesized URL, turn0search3) safely", () => {
  const input = [
    "这是来自联网搜索的结论【4:0†source】，包含编号 [1] 和范围 [2-4] 以及外链 ([openai.com](https://openai.com/?utm_source=chatgpt.com))。",
    "English word turn0search3 next word cite turn0search5 end.",
    "私有标记：\uE200cite\uE202turn0search1\uE201正常文本。",
    "普通链接 [PayForGPT](https://payforgpt.com) 和代码 `arr[1]` 必须保留。",
    "",
    "```js",
    'const x = "【4:0†source】 [1] turn0search3";',
    "```",
  ].join("\n");

  const out = Cleaner.cleanMarkdown(input);
  const [prosePart, codePart] = out.split("```js");
  const firstLine = prosePart.split("\n")[0];
  assert.ok(!prosePart.includes("【4:0†source】"));
  assert.ok(!prosePart.includes("turn0search3"));
  assert.ok(!prosePart.includes("turn0search5"));
  assert.ok(!prosePart.includes("\uE200"));
  assert.ok(!prosePart.includes("openai.com/?utm_source=chatgpt.com"));
  assert.ok(!firstLine.includes("[1]"));
  assert.ok(!firstLine.includes("[2-4]"));
  assert.ok(prosePart.includes("English word next word end."));
  assert.ok(prosePart.includes("[PayForGPT](https://payforgpt.com)"));
  assert.ok(prosePart.includes("`arr[1]`"));
  assert.ok(codePart.includes('const x = "【4:0†source】 [1] turn0search3";'));
});

test("cleanMarkdown normalizes LaTeX delimiters and protects math in CJK spacing", () => {
  const input = "质能方程\\( E = mc^2 \\)和ChatGPT4测试，链接[官网](https://payforgpt.com/tools/chatgpt-markdown)。\n\\[\na_1 + b_2 = c\n\\]";
  const out = Cleaner.cleanMarkdown(input, { normalizeLatex: true, cjkSpacing: true });
  assert.ok(out.includes("$E = mc^2$"));
  assert.ok(out.includes("$$\na_1 + b_2 = c\n$$"));
  assert.ok(out.includes("ChatGPT4 测试"));
  assert.ok(out.includes("https://payforgpt.com/tools/chatgpt-markdown"));
});

test("cleanMarkdown optional emoji and horizontal rule stripping", () => {
  const input = "## 标题 🚀\n\n---\n\n正文 ✅";
  const out = Cleaner.cleanMarkdown(input, { removeEmoji: true, stripHorizontalRules: true });
  assert.ok(!out.includes("🚀"));
  assert.ok(!out.includes("✅"));
  assert.ok(!out.includes("---"));
  assert.ok(out.includes("## 标题"));
  assert.ok(out.includes("正文"));
});

test("markdownToPlainText strips markdown syntax while preserving math formulas $a*b*c$ and $x_1 + x_2$", () => {
  const md = [
    "## 重点总结",
    "",
    "> 引用里的 **加粗** 和 *斜体* 以及 `inline_code`。",
    "",
    "行内公式 $a*b*c$ 与 $x_1 + x_2$ 不能破坏星号和下划线！",
    "",
    "$$",
    "f(x) = a*b + x_1",
    "$$",
    "",
    "- 列表项一",
    "- 列表项二",
  ].join("\n");

  const plain = Cleaner.markdownToPlainText(md);
  assert.ok(!plain.includes("## "));
  assert.ok(!plain.includes("**"));
  assert.ok(!plain.includes("> "));
  assert.ok(plain.includes("重点总结"));
  assert.ok(plain.includes("引用里的 加粗 和 斜体 以及 inline_code。"));
  assert.ok(plain.includes("$a*b*c$"));
  assert.ok(plain.includes("$x_1 + x_2$"));
  assert.ok(plain.includes("f(x) = a*b + x_1"));
  assert.ok(plain.includes("• 列表项一"));
});

test("markdownToRichHtml generates flat inline-style HTML (zero <style> tags) for Word and WeChat themes", () => {
  const md = [
    "## 对比测试",
    "",
    "公式 $a*b*c$ 与 **加粗**，以及 [安全链接](https://payforgpt.com) 和 [危险链接](javascript:alert(1))。",
    "",
    "| 项目 | 状态 |",
    "| --- | --- |",
    "| Word | OK |",
    "",
    "> 提示信息",
    "",
    "```python",
    "print('<script>alert(1)</script>')",
    "```",
  ].join("\n");

  const wordHtml = Cleaner.markdownToRichHtml(md, "word");
  const wechatHtml = Cleaner.markdownToRichHtml(md, "wechat");

  for (const html of [wordHtml, wechatHtml]) {
    assert.ok(!html.includes("<style"), "Must not contain <style> tags");
    assert.ok(!html.includes("javascript:"), "Must sanitize unsafe URLs");
    assert.ok(!html.includes("<script>"), "Must escape HTML in code blocks");
    assert.ok(html.includes("$a*b*c$"), "Must not corrupt math * into <em>");
    assert.ok(!html.includes("<em>b</em>"), "Must not wrap math *b* in <em>");
    assert.ok(html.includes("<table style="));
    assert.ok(html.includes("<blockquote style="));
    assert.ok(html.includes("<pre style="));
    assert.ok(html.includes('href="https://payforgpt.com"'));
  }

  assert.ok(wordHtml.startsWith("<div style="));
  assert.ok(wechatHtml.startsWith("<section style="));
  assert.ok(wechatHtml.includes("#047857"), "WeChat theme should use PayForGPT emerald accent");
});

test("htmlElementToMarkdown extracts headings, KaTeX math, tables, code blocks, and skips UI buttons", () => {
  const root = h("div", { class: "markdown" }, [
    h("div", { class: "ds-think-content" }, [h("p", {}, ["隐藏思考步骤"])]),
    h("h2", {}, ["AI 总结"]),
    h("p", {}, [
      "支持 ",
      h("strong", {}, ["粗体"]),
      " 与行内公式 ",
      h("span", { class: "katex" }, [
        h("span", { class: "katex-mathml" }, [
          h("math", {}, [
            h("semantics", {}, [
              h("annotation", { encoding: "application/x-tex" }, ["E = mc^2"]),
            ]),
          ]),
        ]),
        h("span", { class: "katex-html", "aria-hidden": "true" }, ["E=mc2"]),
      ]),
      "。",
    ]),
    h("pre", {}, [
      h("button", {}, ["Copy code"]),
      h("code", { class: "language-js" }, ["const a = 1;\n"]),
    ]),
    h("table", {}, [
      h("thead", {}, [h("tr", {}, [h("th", {}, ["列A"]), h("th", {}, ["列B"])])]),
      h("tbody", {}, [h("tr", {}, [h("td", {}, ["值1"]), h("td", {}, ["值2"])])]),
    ]),
    h("div", { class: "pfg-cc-bar", "data-pfg-clean-copy": "bar" }, [
      h("button", {}, ["✨ 干净复制"]),
    ]),
  ]);

  const rawMd = Cleaner.htmlElementToMarkdown(root);
  assert.ok(rawMd.includes("<think>\n隐藏思考步骤\n</think>"));
  assert.ok(rawMd.includes("## AI 总结"));
  assert.ok(rawMd.includes("**粗体**"));
  assert.ok(rawMd.includes("$E = mc^2$"));
  assert.ok(!rawMd.includes("E=mc2"), "Should not duplicate katex-html visual layer");
  assert.ok(rawMd.includes("```js\nconst a = 1;\n```"));
  assert.ok(!rawMd.includes("Copy code"));
  assert.ok(!rawMd.includes("干净复制"));
  assert.ok(rawMd.includes("| 列A | 列B |"));

  const cleaned = Cleaner.cleanMarkdown(rawMd, { stripThinkingTags: true });
  assert.ok(!cleaned.includes("隐藏思考步骤"));
  assert.ok(cleaned.includes("## AI 总结"));
});

test("computeTextStats computes CJK, Latin, chars, paragraphs and reading minutes", () => {
  const stats = Cleaner.computeTextStats("你好世界 ChatGPT\n\n第二段 test 123");
  assert.equal(stats.cjkCount, 7);
  assert.equal(stats.latinWordCount, 3);
  assert.equal(stats.wordCount, 10);
  assert.equal(stats.paragraphCount, 2);
  assert.equal(stats.readingMinutes, 1);
  assert.ok(stats.charCount > 0);
});

test("manifest.json follows MV3 minimal permissions and all referenced assets exist", () => {
  const manifestPath = path.join(ROOT, "manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.version, "1.0.0");
  assert.deepEqual(manifest.permissions, ["storage"]);
  assert.equal(manifest.host_permissions, undefined);

  const matches = manifest.content_scripts[0].matches;
  for (const required of [
    "https://chatgpt.com/*",
    "https://chat.openai.com/*",
    "https://chat.deepseek.com/*",
    "https://claude.ai/*",
    "https://gemini.google.com/*",
  ]) {
    assert.ok(matches.includes(required), `Missing match: ${required}`);
  }

  for (const iconRel of Object.values(manifest.icons)) {
    assert.ok(fs.existsSync(path.join(ROOT, iconRel)), `Missing icon: ${iconRel}`);
  }
  assert.ok(fs.existsSync(path.join(ROOT, manifest.action.default_popup)));
  for (const jsRel of manifest.content_scripts[0].js) {
    assert.ok(fs.existsSync(path.join(ROOT, jsRel)), `Missing content script: ${jsRel}`);
  }
  for (const cssRel of manifest.content_scripts[0].css) {
    assert.ok(fs.existsSync(path.join(ROOT, cssRel)), `Missing content CSS: ${cssRel}`);
  }

  assert.equal(manifest.default_locale, "zh_CN");
  assert.equal(manifest.name, "__MSG_extName__");
  assert.equal(manifest.short_name, "__MSG_extShortName__");
  assert.equal(manifest.description, "__MSG_extDesc__");

  for (const loc of ["zh_CN", "zh_TW", "en"]) {
    const locFile = path.join(ROOT, "_locales", loc, "messages.json");
    assert.ok(fs.existsSync(locFile), `Missing locale file: ${loc}`);
    const msgs = JSON.parse(fs.readFileSync(locFile, "utf8"));
    assert.ok(msgs.extName.message.length <= 45, `${loc} extName exceeds 45 chars`);
    assert.ok(msgs.extShortName.message.length <= 12, `${loc} extShortName exceeds 12 chars`);
    assert.ok(msgs.extDesc.message.length <= 132, `${loc} extDesc exceeds 132 chars`);
  }
});
