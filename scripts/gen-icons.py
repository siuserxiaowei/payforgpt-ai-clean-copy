#!/usr/bin/env python3
"""Generate crisp PayForGPT emerald-gradient RGBA PNG icons (16, 32, 48, 128) via headless Chrome + Pillow."""
import subprocess
import tempfile
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ICONS_DIR = ROOT / "icons"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

SVG_HTML = """<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body {
    width: 512px;
    height: 512px;
    background: transparent;
    overflow: hidden;
  }
</style>
</head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#059669"/>
      <stop offset="52%" stop-color="#047857"/>
      <stop offset="100%" stop-color="#064e3b"/>
    </linearGradient>
    <linearGradient id="sheet" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#f3efe6"/>
    </linearGradient>
    <linearGradient id="spark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="100%" stop-color="#f59e0b"/>
    </linearGradient>
    <filter id="shadow" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#022c22" flood-opacity="0.32"/>
    </filter>
  </defs>

  <!-- Rounded emerald tile -->
  <rect x="20" y="20" width="472" height="472" rx="112" fill="url(#bg)"/>
  <rect x="24" y="24" width="464" height="464" rx="108" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="6"/>

  <!-- Subtle back copy sheet -->
  <rect x="150" y="96" width="230" height="284" rx="28" fill="rgba(255,255,255,0.24)" stroke="rgba(255,255,255,0.45)" stroke-width="6"/>

  <!-- Front crisp ivory document sheet -->
  <g filter="url(#shadow)">
    <rect x="116" y="132" width="234" height="284" rx="28" fill="url(#sheet)"/>
  </g>

  <!-- Clean formatted typography lines on document -->
  <rect x="156" y="182" width="112" height="22" rx="11" fill="#047857"/>
  <rect x="156" y="228" width="154" height="16" rx="8" fill="#cbd5e1"/>
  <rect x="156" y="264" width="154" height="16" rx="8" fill="#cbd5e1"/>
  <rect x="156" y="300" width="118" height="16" rx="8" fill="#cbd5e1"/>

  <!-- Check pill at bottom-left of sheet -->
  <rect x="156" y="344" width="96" height="34" rx="17" fill="#ecfdf5" stroke="#a7f3d0" stroke-width="4"/>
  <path d="M180 361 L195 375 L226 347" fill="none" stroke="#047857" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- 4-point clean sparkle badge (top-right) -->
  <circle cx="384" cy="142" r="64" fill="#064e3b" opacity="0.22"/>
  <path d="M384 74 C389 116, 404 131, 446 136 C404 141, 389 156, 384 198 C379 156, 364 141, 322 136 C364 131, 379 116, 384 74 Z"
        fill="url(#spark)" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/>

  <!-- Small secondary sparkle -->
  <path d="M412 222 C414 236, 419 241, 433 243 C419 245, 414 250, 412 264 C410 250, 405 245, 391 243 C405 241, 410 236, 412 222 Z"
        fill="#a7f3d0"/>
</svg>
</body>
</html>
"""


def main() -> None:
    ICONS_DIR.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        html_path = Path(tmp) / "icon.html"
        raw_png = Path(tmp) / "icon-512.png"
        html_path.write_text(SVG_HTML, encoding="utf-8")

        subprocess.run(
            [
                CHROME,
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                "--default-background-color=00000000",
                "--force-device-scale-factor=1",
                "--window-size=512,512",
                f"--screenshot={raw_png}",
                html_path.as_uri(),
            ],
            check=True,
            capture_output=True,
        )

        master = Image.open(raw_png).convert("RGBA")
        if master.size != (512, 512):
            master = master.crop((0, 0, 512, 512))

        for size in (128, 48, 32, 16):
            resized = master.resize((size, size), Image.Resampling.LANCZOS)
            out_path = ICONS_DIR / f"icon-{size}.png"
            resized.save(out_path, format="PNG", optimize=True)
            print(f"OK {out_path.name}: {resized.size} mode={resized.mode} ({out_path.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
