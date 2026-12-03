#!/usr/bin/env python3
"""Render Chrome Web Store & Microsoft Edge Add-ons 24-bit RGB PNG assets via headless Chrome + Pillow."""
import base64
import subprocess
import tempfile
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "store-assets"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


def data_uri_png(path: Path) -> str:
    return "data:image/png;base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def base_styles() -> str:
    return """
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%; overflow: hidden;
      font-family: "PingFang SC", "PingFang TC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    """


def screenshot_1_html(icon_uri: str) -> str:
    """Screenshot 1: Before/After Word & WeChat copy comparison + in-page pill button mockup."""
    return f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><style>
{base_styles()}
body {{
  width: 1280px; height: 800px;
  background: radial-gradient(circle at 82% 18%, #d1fae5 0%, #faf8f4 46%, #f3efe6 100%);
  color: #0f172a;
  display: flex; flex-direction: column; justify-content: space-between;
  padding: 46px 64px 42px;
}}
.header {{
  display: flex; align-items: flex-end; justify-content: space-between; gap: 24px;
}}
.left-head {{ display: flex; flex-direction: column; gap: 12px; max-width: 780px; }}
.pill {{
  display: inline-flex; align-items: center; gap: 9px; width: fit-content;
  padding: 7px 15px; border-radius: 999px;
  background: #ecfdf5; border: 1px solid #a7f3d0;
  color: #065f46; font-size: 14px; font-weight: 700;
}}
.pill img {{ width: 22px; height: 22px; border-radius: 5px; }}
h1 {{
  font-size: 42px; line-height: 1.2; font-weight: 800; letter-spacing: -0.02em; color: #0f172a;
}}
h1 span {{ color: #047857; }}
.sub {{ font-size: 17px; color: #374151; font-weight: 500; }}

.inpage-demo {{
  background: #ffffff; border: 1px solid #d1d5db; border-radius: 16px;
  padding: 14px 18px; width: 356px;
  box-shadow: 0 12px 28px rgba(4, 120, 87, 0.12);
}}
.inpage-label {{ font-size: 11.5px; font-weight: 700; color: #6b7280; margin-bottom: 8px; }}
.inpage-row {{ display: flex; align-items: center; justify-content: space-between; gap: 8px; }}
.inpage-native {{ display: flex; gap: 10px; color: #9ca3af; font-size: 13px; }}
.pfg-pill {{
  display: inline-flex; align-items: center;
  border-radius: 999px; background: #faf8f4; border: 1.5px solid #047857;
  color: #065f46; font-size: 13px; font-weight: 700; overflow: hidden;
  box-shadow: 0 3px 10px rgba(4, 120, 87, 0.18);
}}
.pfg-pill .main {{ padding: 6px 12px; }}
.pfg-pill .caret {{ padding: 6px 10px; border-left: 1px solid #a7f3d0; background: #ecfdf5; }}

.compare {{
  display: grid; grid-template-columns: 1fr 48px 1fr; align-items: stretch; gap: 14px;
  flex: 1; margin: 26px 0 18px;
}}
.panel {{
  background: #ffffff; border-radius: 20px; border: 1px solid #d1d5db;
  overflow: hidden; display: flex; flex-direction: column;
  box-shadow: 0 18px 42px rgba(15, 23, 42, 0.08);
}}
.panel.after {{
  border: 2px solid #047857;
  box-shadow: 0 22px 48px rgba(4, 120, 87, 0.16);
}}
.p-head {{
  padding: 14px 20px; display: flex; align-items: center; justify-content: space-between;
  border-bottom: 1px solid #e5e7eb; font-size: 15px; font-weight: 800;
}}
.panel.before .p-head {{ background: #fef2f2; color: #991b1b; }}
.panel.after .p-head {{ background: #ecfdf5; color: #065f46; }}
.tag-bad {{ background: #fee2e2; color: #991b1b; font-size: 12px; padding: 3px 10px; border-radius: 999px; font-weight: 700; }}
.tag-ok {{ background: #047857; color: #ffffff; font-size: 12px; padding: 3px 10px; border-radius: 999px; font-weight: 700; }}

.before-body {{
  padding: 20px 22px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13.5px; line-height: 1.72; color: #374151; background: #fcfcfd; flex: 1;
}}
.hl-bad {{
  background: #fee2e2; color: #991b1b; padding: 1px 5px; border-radius: 4px; font-weight: 700;
}}
.after-body {{
  padding: 20px 24px; flex: 1; background: #ffffff;
  display: flex; flex-direction: column; gap: 12px;
}}
.wx-h2 {{
  font-size: 19px; font-weight: 800; color: #065f46;
  padding-left: 10px; border-left: 4px solid #047857; line-height: 1.35;
}}
.wx-p {{ font-size: 14px; line-height: 1.7; color: #1f2937; }}
.wx-p strong {{ color: #065f46; }}
.wx-table {{
  width: 100%; border-collapse: collapse; font-size: 13px;
}}
.wx-table th {{
  background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 7px 10px; text-align: left; font-weight: 700;
}}
.wx-table td {{
  border: 1px solid #d1d5db; padding: 7px 10px; color: #1f2937;
}}
.wx-quote {{
  border-left: 4px solid #047857; background: #ecfdf5; padding: 9px 13px;
  border-radius: 0 8px 8px 0; font-size: 13px; color: #065f46; font-weight: 600;
}}
.arrow {{
  display: flex; align-items: center; justify-content: center;
}}
.arrow-circle {{
  width: 46px; height: 46px; border-radius: 50%; background: #047857; color: #ffffff;
  font-size: 22px; font-weight: 800; display: flex; align-items: center; justify-content: center;
  box-shadow: 0 8px 20px rgba(4, 120, 87, 0.3);
}}

.foot {{
  display: flex; align-items: center; justify-content: space-between;
  font-size: 14px; color: #4b5563; font-weight: 600;
}}
.foot strong {{ color: #047857; }}
.badges {{ display: flex; gap: 10px; }}
.b {{ background: #ffffff; border: 1px solid #d1d5db; padding: 5px 12px; border-radius: 999px; font-size: 13px; color: #0f172a; font-weight: 700; }}
</style></head><body>
  <div class="header">
    <div class="left-head">
      <div class="pill"><img src="{icon_uri}" /> PayForGPT · Chrome &amp; Edge 免费本地工具</div>
      <h1>一键干净复制 AI 回答到 <span>Word / 公众号</span></h1>
      <div class="sub">自动去除 ** 星号、&lt;think&gt; 思考块与【4:0†source】引用，保留公式、表格与代码块</div>
    </div>
    <div class="inpage-demo">
      <div class="inpage-label">AI 回复底部自动注入（不破坏原页面）</div>
      <div class="inpage-row">
        <div class="inpage-native">📋 👍 👎 ↻</div>
        <div class="pfg-pill"><span class="main">✨ 干净复制</span><span class="caret">▾</span></div>
      </div>
    </div>
  </div>

  <div class="compare">
    <div class="panel before">
      <div class="p-head">
        <span>直接 Ctrl+C 粘贴的痛点</span>
        <span class="tag-bad">满屏符号 &amp; 乱码</span>
      </div>
      <div class="before-body">
        <span class="hl-bad">&lt;think&gt;</span><br/>
        先分析用户需要的对比表格与公式格式...<br/>
        <span class="hl-bad">&lt;/think&gt;</span><br/><br/>
        <span class="hl-bad">##</span> AI 回答整理示例 <span class="hl-bad">【4:0†source】</span><br/><br/>
        1. <span class="hl-bad">**推理标签残留**</span>：含 <span class="hl-bad">[1]</span> 与 <span class="hl-bad">turn0search3</span>。<br/>
        2. <span class="hl-bad">**公式星号误伤**</span>：行内 <span class="hl-bad">\\( E = mc^2 \\)</span> 与 $a*b*c$ 粘贴 Word 变斜体。<br/><br/>
        | 平台 | 痛点 |<br/>
        | --- | --- |<br/>
        | Word | Markdown 符号原样显示 |<br/>
        | 公众号 | 表格与代码块样式全部丢失 |
      </div>
    </div>

    <div class="arrow"><div class="arrow-circle">→</div></div>

    <div class="panel after">
      <div class="p-head">
        <span>✨ 干净复制 → 粘贴到 Word / 公众号</span>
        <span class="tag-ok">零星号 · 样式完整</span>
      </div>
      <div class="after-body">
        <div class="wx-h2">AI 回答整理示例</div>
        <div class="wx-p">1. <strong>推理标签残留</strong>：已自动剔除思考块、联网编号与内部引用标记。</div>
        <div class="wx-p">2. <strong>公式星号保护</strong>：行内公式 $E = mc^2$ 与 $a*b*c$ 完整保留，绝不误判斜体。</div>
        <table class="wx-table">
          <thead><tr><th>目标平台</th><th>清洗后效果</th></tr></thead>
          <tbody>
            <tr><td>Microsoft Word / WPS</td><td>标题、加粗、1px 边框表格一步到位</td></tr>
            <tr><td>微信公众号编辑器</td><td>内联翡翠绿排版，代码块与引用完整保留</td></tr>
          </tbody>
        </table>
        <div class="wx-quote">提示：代码块内的 [1]、&lt;think&gt; 与公式原样保护，绝不误删。</div>
      </div>
    </div>
  </div>

  <div class="foot">
    <div>在线网页完整版：<strong>payforgpt.com/tools/chatgpt-markdown</strong></div>
    <div class="badges">
      <span class="b">Word 富文本</span>
      <span class="b">公众号 HTML</span>
      <span class="b">Clean Markdown</span>
      <span class="b">无星号纯文本</span>
    </div>
  </div>
</body></html>"""


def screenshot_2_html(icon_uri: str) -> str:
    """Screenshot 2: Popup Sandbox with DeepSeek <think> & LaTeX formula cleaning."""
    return f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><style>
{base_styles()}
body {{
  width: 1280px; height: 800px;
  background: radial-gradient(circle at 18% 82%, #d1fae5 0%, #faf8f4 48%, #f3efe6 100%);
  color: #0f172a;
  display: flex; align-items: center; justify-content: space-between;
  padding: 50px 68px;
}}
.left {{
  width: 620px; display: flex; flex-direction: column; gap: 20px;
}}
.pill {{
  display: inline-flex; align-items: center; gap: 10px; width: fit-content;
  padding: 8px 16px; border-radius: 999px;
  background: #ecfdf5; border: 1px solid #a7f3d0;
  color: #065f46; font-size: 14.5px; font-weight: 700;
}}
.pill img {{ width: 22px; height: 22px; border-radius: 5px; }}
h1 {{
  font-size: 44px; line-height: 1.22; font-weight: 800; letter-spacing: -0.02em; color: #0f172a;
}}
h1 span {{ color: #047857; }}
.sub {{ font-size: 18px; line-height: 1.6; color: #374151; font-weight: 500; }}
.cards {{ display: flex; flex-direction: column; gap: 13px; }}
.feat {{
  display: flex; align-items: flex-start; gap: 14px;
  background: rgba(255,255,255,0.9); border: 1px solid #e5e7eb; border-radius: 15px;
  padding: 15px 18px; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
}}
.num {{
  width: 28px; height: 28px; border-radius: 8px; background: #047857; color: #fff;
  font-size: 14px; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}}
.ft {{ font-size: 16px; font-weight: 700; color: #0f172a; }}
.fd {{ font-size: 13.5px; color: #4b5563; margin-top: 3px; line-height: 1.45; }}
.brand-foot {{ font-size: 14px; color: #4b5563; font-weight: 600; }}
.brand-foot strong {{ color: #047857; }}

/* Realistic Popup Mockup */
.popup-shell {{
  width: 472px; background: #faf8f4; border-radius: 20px; border: 1px solid #cbd5e1;
  box-shadow: 0 28px 60px rgba(6, 95, 70, 0.2), 0 8px 20px rgba(15, 23, 42, 0.08);
  overflow: hidden;
}}
.topbar {{
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 16px; background: #ffffff; border-bottom: 1px solid #e5e7eb;
}}
.brand {{ display: flex; align-items: center; gap: 10px; }}
.brand img {{ width: 28px; height: 28px; border-radius: 7px; }}
.b-title {{ font-size: 15px; font-weight: 800; color: #0f172a; }}
.b-sub {{ font-size: 11px; color: #4b5563; }}
.lang {{ display: inline-flex; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; background: #faf8f4; }}
.lang span {{ padding: 4px 8px; font-size: 11px; font-weight: 700; color: #4b5563; }}
.lang span.active {{ background: #047857; color: #ffffff; }}
.tabs {{ display: grid; grid-template-columns: 1fr 1fr; background: #ffffff; border-bottom: 1px solid #e5e7eb; }}
.tab {{ text-align: center; padding: 10px 8px; font-size: 13px; font-weight: 700; color: #4b5563; border-bottom: 3px solid transparent; }}
.tab.active {{ color: #047857; border-bottom-color: #047857; }}
.body {{ padding: 14px 16px; }}
.card {{ background: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 13px; }}
.chead {{ display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }}
.ctitle {{ font-size: 13px; font-weight: 700; color: #0f172a; }}
.chips {{ display: flex; gap: 6px; }}
.chip {{ font-size: 11px; font-weight: 600; background: #faf8f4; border: 1px solid #e5e7eb; padding: 3px 8px; border-radius: 6px; color: #374151; }}
.ta {{
  background: #fcfcfb; border: 1.5px solid #047857; border-radius: 8px; padding: 9px 10px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11.5px; line-height: 1.5; color: #374151;
}}
.modes {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-top: 10px; }}
.mode {{ text-align: center; font-size: 11.5px; font-weight: 700; padding: 6px 4px; border-radius: 8px; background: #faf8f4; border: 1px solid #e5e7eb; color: #4b5563; }}
.mode.active {{ background: #047857; border-color: #047857; color: #ffffff; }}
.prev {{ margin-top: 10px; border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden; }}
.phead {{ display: flex; justify-content: space-between; padding: 6px 10px; background: #faf8f4; border-bottom: 1px solid #e5e7eb; font-size: 11px; font-weight: 700; color: #374151; }}
.pbody {{ padding: 11px 12px; background: #ffffff; display: flex; flex-direction: column; gap: 8px; }}
.ph2 {{ font-size: 14.5px; font-weight: 800; color: #065f46; border-left: 3.5px solid #047857; padding-left: 8px; }}
.pp {{ font-size: 12.5px; line-height: 1.6; color: #1f2937; }}
.pp strong {{ color: #065f46; }}
.pquote {{ background: #ecfdf5; border-left: 3px solid #047857; padding: 7px 10px; font-size: 11.5px; color: #065f46; border-radius: 0 6px 6px 0; }}
.acts {{ display: flex; gap: 8px; margin-top: 10px; }}
.bpri {{ flex: 1; text-align: center; background: #047857; color: #fff; font-size: 12.5px; font-weight: 700; padding: 8px; border-radius: 8px; }}
.bsec {{ background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; font-size: 12px; font-weight: 700; padding: 8px 12px; border-radius: 8px; }}
.ok {{ margin-top: 7px; text-align: center; font-size: 11.5px; font-weight: 700; color: #047857; }}
.foot {{ padding: 11px 16px; background: #ffffff; border-top: 1px solid #e5e7eb; }}
.flinks {{ display: flex; justify-content: space-between; font-size: 12px; font-weight: 700; color: #047857; text-decoration: underline; }}
.fnote {{ margin-top: 6px; text-align: center; font-size: 11px; color: #4b5563; }}
</style></head><body>
  <div class="left">
    <div class="pill"><img src="{icon_uri}" /> 内置离线清洗台 · 简 / 繁 / EN 三语切换</div>
    <h1>一键剔除 <span>&lt;think&gt;</span> 思考块<br/>与 <span>LaTeX</span> 乱码公式</h1>
    <p class="sub">不止于四大主流平台——点击浏览器图标打开「快速清洗台」，来自 Kimi、豆包、Grok、Perplexity 的回答也能瞬间洗净并实时预览。</p>
    <div class="cards">
      <div class="feat">
        <div class="num">1</div>
        <div>
          <div class="ft">DeepSeek &lt;think&gt; / &lt;thinking&gt; 精准清除</div>
          <div class="fd">自动移除推理过程块，同时严格保护 fenced 代码块内的示例标签不误删。</div>
        </div>
      </div>
      <div class="feat">
        <div class="num">2</div>
        <div>
          <div class="ft">公式定界符规整 + 乘号/下标零误伤</div>
          <div class="fd">\\(E=mc^2\\) → $E=mc^2$、\\[...\\] → $$...$$；$a*b*c$ 与 $x_1+x_2$ 绝不变斜体。</div>
        </div>
      </div>
      <div class="feat">
        <div class="num">3</div>
        <div>
          <div class="ft">支持一键导出 .md / .txt 与字数统计</div>
          <div class="fd">实时显示字符数、词数、段落数与阅读时长，支持中英文自动空格规整。</div>
        </div>
      </div>
    </div>
    <div class="brand-foot">独立第三方本地工具：<strong>payforgpt.com/tools/chatgpt-markdown</strong></div>
  </div>

  <div class="popup-shell">
    <div class="topbar">
      <div class="brand">
        <img src="{icon_uri}" />
        <div>
          <div class="b-title">AI 干净复制</div>
          <div class="b-sub">纯本地零上传 · PayForGPT 工具</div>
        </div>
      </div>
      <div class="lang"><span class="active">简体</span><span>繁體</span><span>EN</span></div>
    </div>
    <div class="tabs">
      <div class="tab active">快速清洗台</div>
      <div class="tab">页面按钮与规则设置</div>
    </div>
    <div class="body">
      <div class="card">
        <div class="chead">
          <div class="ctitle">粘贴任意 AI 回答（Kimi / 豆包 / Grok）</div>
          <div class="chips"><span class="chip">填入示例</span><span class="chip">清空</span></div>
        </div>
        <div class="ta">
          &lt;think&gt;整理 DeepSeek 思考标签与公式...&lt;/think&gt;<br/>
          ## 公式与排版对比【4:0†source】<br/>
          行内公式 \\( E = mc^2 \\) 与 $a*b*c$ [1] turn0search3
        </div>
        <div class="modes">
          <div class="mode">Word 富文本</div>
          <div class="mode active">公众号 HTML</div>
          <div class="mode">Clean MD</div>
          <div class="mode">纯文本</div>
        </div>
        <div class="prev">
          <div class="phead"><span>实时清洗预览</span><span>128 字符 · 3 段 · 约 1 分钟</span></div>
          <div class="pbody">
            <div class="ph2">公式与排版对比</div>
            <div class="pp">行内公式 <strong>$E = mc^2$</strong> 与 <strong>$a*b*c$</strong> 完整保留，引用标记与思考过程已自动清理。</div>
            <div class="pquote">✓ 零 &lt;style&gt; 标签纯内联样式，直接粘贴至微信公众号后台不丢格式。</div>
          </div>
        </div>
        <div class="acts">
          <div class="bpri">一键干净复制</div>
          <div class="bsec">下载 .md</div>
        </div>
        <div class="ok">✓ 已复制公众号排版（可直接 Ctrl+V 粘贴到公众号后台）</div>
      </div>
    </div>
    <div class="foot">
      <div class="flinks"><span>网页完整版</span><span>更多免费工具</span><span>订阅与开票指南</span></div>
      <div class="fnote">独立第三方本地工具 · 零数据上传</div>
    </div>
  </div>
</body></html>"""


def screenshot_3_html(icon_uri: str) -> str:
    """Screenshot 3: Zero-upload privacy & 4-platform support (ChatGPT/DeepSeek/Claude/Gemini)."""
    return f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><style>
{base_styles()}
body {{
  width: 1280px; height: 800px;
  background: radial-gradient(circle at 80% 80%, #d1fae5 0%, #faf8f4 46%, #f3efe6 100%);
  color: #0f172a;
  display: flex; align-items: center; justify-content: space-between;
  padding: 50px 68px;
}}
.left {{ width: 630px; display: flex; flex-direction: column; gap: 22px; }}
.pill {{
  display: inline-flex; align-items: center; gap: 10px; width: fit-content;
  padding: 8px 16px; border-radius: 999px;
  background: #ecfdf5; border: 1px solid #a7f3d0;
  color: #065f46; font-size: 14.5px; font-weight: 700;
}}
.pill img {{ width: 22px; height: 22px; border-radius: 5px; }}
h1 {{
  font-size: 44px; line-height: 1.22; font-weight: 800; letter-spacing: -0.02em; color: #0f172a;
}}
h1 span {{ color: #047857; }}
.sub {{ font-size: 18px; line-height: 1.6; color: #374151; font-weight: 500; }}

.platforms {{
  display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
}}
.pcard {{
  background: #ffffff; border: 1px solid #d1d5db; border-radius: 14px; padding: 15px 17px;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
}}
.pname {{ font-size: 16px; font-weight: 800; color: #047857; }}
.pdom {{ font-size: 12px; font-family: ui-monospace, monospace; color: #6b7280; margin-top: 2px; }}
.pdesc {{ font-size: 13px; color: #374151; margin-top: 6px; line-height: 1.45; }}

.privacy-bar {{
  background: #064e3b; color: #ecfdf5; border-radius: 16px; padding: 16px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 14px;
  box-shadow: 0 12px 28px rgba(6, 78, 59, 0.22);
}}
.pb-title {{ font-size: 15px; font-weight: 800; color: #ffffff; }}
.pb-sub {{ font-size: 12.5px; color: #a7f3d0; margin-top: 3px; }}
.pb-badge {{
  background: rgba(255,255,255,0.16); border: 1px solid rgba(255,255,255,0.3);
  padding: 6px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; white-space: nowrap;
}}

/* Settings Popup Mockup */
.popup-shell {{
  width: 460px; background: #faf8f4; border-radius: 20px; border: 1px solid #cbd5e1;
  box-shadow: 0 28px 60px rgba(6, 95, 70, 0.18), 0 8px 20px rgba(15, 23, 42, 0.08);
  overflow: hidden;
}}
.topbar {{
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 16px; background: #ffffff; border-bottom: 1px solid #e5e7eb;
}}
.brand {{ display: flex; align-items: center; gap: 10px; }}
.brand img {{ width: 28px; height: 28px; border-radius: 7px; }}
.b-title {{ font-size: 15px; font-weight: 800; color: #0f172a; }}
.b-sub {{ font-size: 11px; color: #4b5563; }}
.lang {{ display: inline-flex; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; background: #faf8f4; }}
.lang span {{ padding: 4px 8px; font-size: 11px; font-weight: 700; color: #4b5563; }}
.lang span.active {{ background: #047857; color: #ffffff; }}
.tabs {{ display: grid; grid-template-columns: 1fr 1fr; background: #ffffff; border-bottom: 1px solid #e5e7eb; }}
.tab {{ text-align: center; padding: 10px 8px; font-size: 13px; font-weight: 700; color: #4b5563; border-bottom: 3px solid transparent; }}
.tab.active {{ color: #047857; border-bottom-color: #047857; }}
.body {{ padding: 14px 16px; display: flex; flex-direction: column; gap: 11px; }}
.card {{ background: #ffffff; border: 1px solid #e5e7eb; border-radius: 13px; padding: 13px; }}
.chead {{ display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }}
.ctitle {{ font-size: 13px; font-weight: 800; color: #0f172a; }}
.saved {{ font-size: 11px; font-weight: 700; color: #065f46; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 2px 8px; border-radius: 999px; }}
.row {{
  display: flex; justify-content: space-between; align-items: center;
  background: #faf8f4; border: 1px solid #e5e7eb; border-radius: 9px; padding: 9px 11px;
}}
.rtitle {{ font-size: 12.5px; font-weight: 700; color: #0f172a; }}
.rdesc {{ font-size: 11px; color: #4b5563; }}
.chk {{
  width: 18px; height: 18px; border-radius: 5px; background: #047857; color: #fff;
  font-size: 12px; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}}
.chk.off {{ background: #ffffff; border: 1.5px solid #cbd5e1; color: transparent; }}
.rules {{ display: flex; flex-direction: column; gap: 8px; }}
.rule {{ display: flex; align-items: flex-start; gap: 9px; }}
.rule strong {{ display: block; font-size: 12.5px; color: #0f172a; }}
.rule small {{ display: block; font-size: 11px; color: #4b5563; }}
.foot {{ padding: 11px 16px; background: #ffffff; border-top: 1px solid #e5e7eb; }}
.flinks {{ display: flex; justify-content: space-between; font-size: 12px; font-weight: 700; color: #047857; text-decoration: underline; }}
.fnote {{ margin-top: 6px; text-align: center; font-size: 11px; color: #4b5563; }}
</style></head><body>
  <div class="left">
    <div class="pill"><img src="{icon_uri}" /> 极简权限 · 纯本地运行零数据上传</div>
    <h1>一次安装，覆盖 <span>四大 AI 平台</span><br/>隐私零妥协</h1>
    <p class="sub">仅申请本地存储权限（storage）保存个人偏好，不申请 Cookie、Tabs 或网络请求权限，绝不上传任何对话内容。</p>

    <div class="platforms">
      <div class="pcard">
        <div class="pname">ChatGPT</div>
        <div class="pdom">chatgpt.com / chat.openai.com</div>
        <div class="pdesc">精准清理【4:0†source】、turn0search、联网角标与 KaTeX 公式</div>
      </div>
      <div class="pcard">
        <div class="pname">DeepSeek</div>
        <div class="pdom">chat.deepseek.com</div>
        <div class="pdesc">自动跳过深度思考折叠区与 &lt;think&gt; 标签，完整保留正文与代码</div>
      </div>
      <div class="pcard">
        <div class="pname">Claude</div>
        <div class="pdom">claude.ai</div>
        <div class="pdesc">原生识别结构化标题、代码块与表格，一键输出 Word / 公众号</div>
      </div>
      <div class="pcard">
        <div class="pname">Gemini</div>
        <div class="pdom">gemini.google.com</div>
        <div class="pdesc">无缝适配深色/浅色主题与公式提取，复制即粘贴不丢排版</div>
      </div>
    </div>

    <div class="privacy-bar">
      <div>
        <div class="pb-title">100% 本地运算 · 零服务器通信</div>
        <div class="pb-sub">开源可审计 · 仅 permissions: ["storage"] · 不追踪、不收集、不读取账号凭据</div>
      </div>
      <div class="pb-badge">MV3 Minimal</div>
    </div>
  </div>

  <div class="popup-shell">
    <div class="topbar">
      <div class="brand">
        <img src="{icon_uri}" />
        <div>
          <div class="b-title">AI 干净复制</div>
          <div class="b-sub">纯本地零上传 · PayForGPT 工具</div>
        </div>
      </div>
      <div class="lang"><span class="active">简体</span><span>繁體</span><span>EN</span></div>
    </div>
    <div class="tabs">
      <div class="tab">快速清洗台</div>
      <div class="tab active">页面按钮与规则设置</div>
    </div>
    <div class="body">
      <div class="card">
        <div class="chead"><div class="ctitle">AI 网页内嵌按钮设置</div><span class="saved">已自动保存</span></div>
        <div class="row">
          <div>
            <div class="rtitle">显示页面「✨ 干净复制」按钮</div>
            <div class="rdesc">自动注入 ChatGPT / DeepSeek / Claude / Gemini 回复底部</div>
          </div>
          <div class="chk">✓</div>
        </div>
      </div>
      <div class="card">
        <div class="chead"><div class="ctitle">文本清洗规则（页面与清洗台共用）</div></div>
        <div class="rules">
          <div class="rule"><div class="chk">✓</div><div><strong>去除 &lt;think&gt; 思考过程</strong><small>剔除 DeepSeek / 推理模型的 &lt;think&gt; 与 &lt;thinking&gt; 块</small></div></div>
          <div class="rule"><div class="chk">✓</div><div><strong>去除引用与联网标记</strong><small>清理【4:0†source】、[1]、([source](url)) 及 turn0search</small></div></div>
          <div class="rule"><div class="chk">✓</div><div><strong>规范 LaTeX 公式定界符</strong><small>\\(...\\) → $...$、\\[...\\] → $$...$$，保护公式内 * 与 _</small></div></div>
          <div class="rule"><div class="chk">✓</div><div><strong>中英文自动加空格与标点规整</strong><small>自动补齐盘古之白，保护 URL、代码块与数学公式</small></div></div>
          <div class="rule"><div class="chk off">✓</div><div><strong>去除 Emoji / 水平分割线（按需开启）</strong><small>适合公文、论文或学术报告一键输出</small></div></div>
        </div>
      </div>
    </div>
    <div class="foot">
      <div class="flinks"><span>网页完整版</span><span>更多免费工具</span><span>订阅与开票指南</span></div>
      <div class="fnote">独立第三方本地工具 · 零数据上传</div>
    </div>
  </div>
</body></html>"""


def promo_tile_html(icon_uri: str) -> str:
    return f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><style>
{base_styles()}
body {{
  width: 440px; height: 280px;
  background: linear-gradient(135deg, #065f46 0%, #047857 55%, #0f766e 100%);
  color: #ffffff;
  display: flex; flex-direction: column; justify-content: space-between;
  padding: 24px 26px;
  position: relative;
}}
.ring {{
  position: absolute; right: -46px; top: -46px;
  width: 190px; height: 190px; border-radius: 50%;
  border: 22px solid rgba(255,255,255,0.09);
}}
.top {{ display: flex; align-items: center; gap: 12px; position: relative; z-index: 1; }}
.top img {{
  width: 46px; height: 46px; border-radius: 12px;
  background: #ffffff; padding: 3px;
  box-shadow: 0 6px 16px rgba(0,0,0,0.22);
}}
.kicker {{
  font-size: 11.5px; font-weight: 700; letter-spacing: 0.04em;
  color: #d1fae5; text-transform: uppercase;
}}
.name {{ font-size: 18px; font-weight: 800; color: #ffffff; margin-top: 2px; }}
.hero {{ position: relative; z-index: 1; }}
.headline {{ font-size: 23px; line-height: 1.3; font-weight: 800; color: #ffffff; }}
.sub {{ font-size: 12.5px; color: #ecfdf5; margin-top: 7px; line-height: 1.45; }}
.tags {{ display: flex; gap: 7px; position: relative; z-index: 1; flex-wrap: wrap; }}
.tag {{
  background: rgba(255,255,255,0.16); border: 1px solid rgba(255,255,255,0.28);
  color: #ffffff; font-size: 11px; font-weight: 700;
  padding: 4px 9px; border-radius: 999px;
}}
</style></head><body>
  <div class="ring"></div>
  <div class="top">
    <img src="{icon_uri}" />
    <div>
      <div class="kicker">PayForGPT Free Extension</div>
      <div class="name">AI Clean Copy</div>
    </div>
  </div>
  <div class="hero">
    <div class="headline">一键干净复制 AI 回答<br/>直达 Word 与公众号</div>
    <div class="sub">去除 ** 星号、&lt;think&gt; 与引用标记 · 支持 ChatGPT / DeepSeek / Claude / Gemini</div>
  </div>
  <div class="tags">
    <span class="tag">Word / 公众号</span>
    <span class="tag">简繁英三语</span>
    <span class="tag">纯本地零上传</span>
  </div>
</body></html>"""


def render_page(html: str, out_path: Path, width: int, height: int) -> None:
    with tempfile.TemporaryDirectory() as tmp:
        html_file = Path(tmp) / "page.html"
        raw_png = Path(tmp) / "raw.png"
        html_file.write_text(html, encoding="utf-8")
        subprocess.run(
            [
                CHROME,
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                "--force-device-scale-factor=1",
                f"--window-size={width},{height}",
                f"--screenshot={raw_png}",
                html_file.as_uri(),
            ],
            check=True,
            capture_output=True,
        )
        # Convert to exact 24-bit RGB PNG (no alpha channel, required by Chrome Web Store & Edge Add-ons)
        img = Image.open(raw_png).convert("RGB")
        if img.size != (width, height):
            img = img.crop((0, 0, width, height))
        img.save(out_path, format="PNG", optimize=True)
        print(f"OK {out_path.name}: {img.size} mode={img.mode} ({out_path.stat().st_size} bytes)")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    icon_uri = data_uri_png(ROOT / "icons/icon-128.png")
    render_page(screenshot_1_html(icon_uri), OUT_DIR / "screenshot-1-before-after-1280x800.png", 1280, 800)
    render_page(screenshot_2_html(icon_uri), OUT_DIR / "screenshot-2-popup-sandbox-1280x800.png", 1280, 800)
    render_page(screenshot_3_html(icon_uri), OUT_DIR / "screenshot-3-privacy-platforms-1280x800.png", 1280, 800)
    render_page(promo_tile_html(icon_uri), OUT_DIR / "small-promo-tile-440x280.png", 440, 280)


if __name__ == "__main__":
    main()
