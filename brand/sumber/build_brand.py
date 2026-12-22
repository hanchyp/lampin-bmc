"""Generate LAMPIN brand sources (HTML/SVG) and render transparent PNGs with headless Chrome."""
import subprocess, sys
from pathlib import Path
from PIL import Image

ROOT = Path(r"D:/Kuliah/lomba/BPC-2/brand")
SRC = ROOT / "sumber"
OUT = ROOT / "png"
TMP = Path(__file__).parent / "raw"
for d in (SRC, OUT, TMP):
    d.mkdir(parents=True, exist_ok=True)
CHROME = r"C:/Program Files/Google/Chrome/Application/chrome.exe"

FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&display=block">'
BASE_CSS = ("html,body{margin:0;background:transparent;}"
            "body{display:flex;align-items:center;justify-content:center;width:100vw;height:100vh;}"
            ".f{font-family:'Fredoka',sans-serif;}")

# Si Pin mascot, 120x120 coordinate space
PIN = '''
<path d="M60 33 V20" stroke="#1F5C46" stroke-width="3.5" stroke-linecap="round"/>
<path d="M60 22 Q47 22 42 11 Q55 9 60 22 Z" fill="#6DBA82"/>
<path d="M60 19 Q66 6 79 7 Q76 20 60 19 Z" fill="#8DBF98"/>
<path d="M18 42 Q18 33 27 33 H93 Q102 33 102 42 Q102 64 85 76 Q73 84 71 99 Q70 106 63 106 H57 Q50 106 49 99 Q47 84 35 76 Q18 64 18 42 Z" fill="#2F7A5C"/>
<path d="M18 48 V42 Q18 33 27 33 H93 Q102 33 102 42 V48 Z" fill="#8DBF98"/>
<circle cx="31" cy="40.5" r="3.2" fill="#F7F1E6"/><circle cx="89" cy="40.5" r="3.2" fill="#F7F1E6"/>
<path d="M27 54 Q27 65 35 72" fill="none" stroke="#8DBF98" stroke-width="1.4" stroke-dasharray="2.5 3"/>
<path d="M93 54 Q93 65 85 72" fill="none" stroke="#8DBF98" stroke-width="1.4" stroke-dasharray="2.5 3"/>
<ellipse cx="50" cy="60" rx="3.6" ry="4.4" fill="#163F30"/><ellipse cx="70" cy="60" rx="3.6" ry="4.4" fill="#163F30"/>
<circle cx="51.2" cy="58.6" r="1.2" fill="#F7F1E6"/><circle cx="71.2" cy="58.6" r="1.2" fill="#F7F1E6"/>
<circle cx="42" cy="68" r="4.5" fill="#F2A7A0" opacity=".8"/><circle cx="78" cy="68" r="4.5" fill="#F2A7A0" opacity=".8"/>
<path d="M53 69 Q60 76 67 69" fill="none" stroke="#163F30" stroke-width="2.6" stroke-linecap="round"/>
'''
# outline silhouette of the mascot (body + sprout), same coordinates
PIN_SILHOUETTE = '''
<path d="M18 42 Q18 33 27 33 H93 Q102 33 102 42 Q102 64 85 76 Q73 84 71 99 Q70 106 63 106 H57 Q50 106 49 99 Q47 84 35 76 Q18 64 18 42 Z"/>
<path d="M60 33 V20 M60 22 Q47 22 42 11 Q55 9 60 22 Z M60 19 Q66 6 79 7 Q76 20 60 19 Z"/>
'''


def page(body, extra_css=""):
    return (f'<!doctype html><html><head><meta charset="utf-8">{FONT}'
            f'<style>{BASE_CSS}{extra_css}</style></head><body>{body}</body></html>')


def wordmark(letter, leaf_a, leaf_b, stem, line):
    shifts = [("l", 2), ("a", -2), ("m", 3), ("p", -1)]
    spans = "".join(f'<span style="transform:translateY({s*5}px)">{c}</span>' for c, s in shifts)
    sprout = (f'<svg width="150" height="130" viewBox="0 0 30 26">'
              f'<path d="M15 26 V14" stroke="{stem}" stroke-width="3" stroke-linecap="round"/>'
              f'<path d="M15 15 Q4 14 2 4 Q12 3 15 15 Z" fill="{leaf_a}"/>'
              f'<path d="M15 13 Q20 1 29 2 Q28 13 15 13 Z" fill="{leaf_b}"/></svg>')
    body = (f'<div style="text-align:center">'
            f'<div class="f wm" style="color:{letter}">{spans}'
            f'<span class="ii" style="transform:translateY(10px)">&#305;{sprout}</span>'
            f'<span style="transform:translateY(-10px)">n</span></div>'
            f'<svg width="760" height="110" viewBox="0 0 150 22" style="display:block;margin:20px auto 0">'
            f'<path d="M4 6 Q40 14 75 7 T146 6" fill="none" stroke="{line}" stroke-width="3.5" stroke-linecap="round"/>'
            f'<path d="M8 11 Q40 18 75 11 T142 10" fill="none" stroke="{line}" stroke-width="1.4" stroke-dasharray="3 4" stroke-linecap="round"/>'
            f'</svg></div>')
    css = (".wm{font-weight:600;font-size:260px;line-height:1;padding-top:120px}"
           ".wm span{display:inline-block}.ii{position:relative}"
           ".ii svg{position:absolute;left:50%;top:-.2em;transform:translateX(-50%)}")
    return page(body, css)


def mascot():
    return page(f'<svg width="1000" height="1000" viewBox="0 0 120 120">{PIN}</svg>')


def sticker_pin():
    # bounds checked: content spans x 31..223, y 25..175 before a -5deg tilt; canvas 250x200
    svg = f'''<svg width="1250" height="1000" viewBox="0 0 250 200">
<g transform="translate(0 12) rotate(-5 127 88)">
 <g fill="#E3DACA" stroke="#E3DACA" stroke-width="16" stroke-linejoin="round" stroke-linecap="round">
  <g transform="translate(20 50)">{PIN_SILHOUETTE}</g>
  <rect x="120" y="20" width="96" height="52" rx="24"/>
  <path d="M134 64 L124 80 L148 70 Z"/>
 </g>
 <g fill="#FFFFFF" stroke="#FFFFFF" stroke-width="14" stroke-linejoin="round" stroke-linecap="round">
  <g transform="translate(20 50)">{PIN_SILHOUETTE}</g>
  <rect x="120" y="20" width="96" height="52" rx="24"/>
  <path d="M134 64 L124 80 L148 70 Z"/>
 </g>
 <g transform="translate(20 50)">{PIN}</g>
 <rect x="120" y="20" width="96" height="52" rx="24" fill="#E8A93A"/>
 <path d="M136 66 L126 78 L146 71 Z" fill="#E8A93A"/>
 <text class="f" x="168" y="42" text-anchor="middle" style="font-size:15px;font-weight:600;fill:#163F30">aku dipakai</text>
 <text class="f" x="168" y="60" text-anchor="middle" style="font-size:15px;font-weight:600;fill:#163F30">lagi!</text>
</g></svg>'''
    return page(svg)


def sticker_badge(number="120", label=("pospak", "dicegah")):
    pts = [(152, 86), (145, 112), (126, 131), (100, 138), (74, 131), (55, 112),
           (48, 86), (55, 60), (74, 41), (100, 34), (126, 41), (145, 60)]
    white = "".join(f'<circle cx="{x}" cy="{y}" r="20"/>' for x, y in pts)
    edge = "".join(f'<circle cx="{x}" cy="{y}" r="21"/>' for x, y in pts)
    sun = "".join(f'<circle cx="{x}" cy="{y}" r="15"/>' for x, y in pts)
    # outer extent = 52 + 20 = 72 from centre (100,86); canvas 170x170 centred
    svg = f'''<svg width="1000" height="1000" viewBox="0 0 170 170">
<g transform="translate(-15 -1) rotate(8 100 86)">
 <g fill="#E3DACA"><circle cx="100" cy="86" r="63"/>{edge}</g>
 <g fill="#FFFFFF"><circle cx="100" cy="86" r="62"/>{white}</g>
 <g fill="#E8A93A"><circle cx="100" cy="86" r="56"/>{sun}</g>
 <circle cx="100" cy="86" r="44" fill="#F7F1E6"/>
 <circle cx="100" cy="86" r="39" fill="none" stroke="#8DBF98" stroke-width="1.5" stroke-dasharray="4 3"/>
 <path d="M100 62 V54" stroke="#1F5C46" stroke-width="2.5" stroke-linecap="round"/>
 <path d="M100 56 Q91 56 88 49 Q97 48 100 56 Z" fill="#6DBA82"/>
 <path d="M100 54 Q104 45 113 46 Q111 55 100 54 Z" fill="#8DBF98"/>
 <text class="f" x="100" y="89" text-anchor="middle" style="font-size:26px;font-weight:600;fill:#1F5C46">{number}</text>
 <text class="f" x="100" y="102" text-anchor="middle" style="font-size:10.5px;font-weight:500;fill:#2F7A5C">{label[0]}</text>
 <text class="f" x="100" y="114" text-anchor="middle" style="font-size:10.5px;font-weight:500;fill:#2F7A5C">{label[1]}</text>
</g></svg>'''
    return page(svg)


ASSETS = {
    "logo-lampin":        (wordmark("#1F5C46", "#6DBA82", "#8DBF98", "#1F5C46", "#E8A93A"), (1500, 900)),
    "logo-lampin-putih":  (wordmark("#FFFFFF", "#8DBF98", "#CFE6D3", "#FFFFFF", "#E8A93A"), (1500, 900)),
    "maskot-si-pin":      (mascot(), (1100, 1100)),
    "stiker-si-pin":      (sticker_pin(), (1350, 1100)),
    "stiker-lencana":     (sticker_badge(), (1100, 1100)),
}


# ---- logo v2: sprout grows from the "l", the dot of the "i" is a fastener ----
CLOTHESPIN = ('<svg width="47" height="100" viewBox="0 0 16 34" style="transform:translateX(-50%) rotate(14deg)">'
              '<rect x="1.5" y="0" width="6" height="34" rx="3" fill="#E8A93A"/>'
              '<rect x="8.5" y="0" width="6" height="34" rx="3" fill="#D9952A"/>'
              '<rect x="0.5" y="12" width="15" height="5" rx="2.5" fill="{metal}"/>'
              '<circle cx="8" cy="14.5" r="1.4" fill="#F7F1E6"/></svg>')
MINIDIAPER = ('<svg width="100" height="93" viewBox="18 30 84 78" style="transform:translateX(-50%) rotate(-8deg)">'
              '<path d="M18 42 Q18 33 27 33 H93 Q102 33 102 42 Q102 64 85 76 Q73 84 71 99 Q70 106 63 106 H57 Q50 106 49 99 Q47 84 35 76 Q18 64 18 42 Z" fill="#2F7A5C"/>'
              '<path d="M18 50 V42 Q18 33 27 33 H93 Q102 33 102 42 V50 Z" fill="#8DBF98"/>'
              '<circle cx="31" cy="41.5" r="4.5" fill="#F7F1E6"/><circle cx="89" cy="41.5" r="4.5" fill="#F7F1E6"/>'
              '<path d="M50 64 Q60 73 70 64" fill="none" stroke="#F7F1E6" stroke-width="5" stroke-linecap="round"/></svg>')
SAFETYPIN = ('<svg width="118" height="55" viewBox="0 0 56 26" style="transform:translateX(-50%) rotate(-18deg)">'
             '<circle cx="9" cy="13" r="5.5" fill="none" stroke="{metal}" stroke-width="2.6"/>'
             '<path d="M12 8.5 H44 M12 17.5 H44" stroke="{metal}" stroke-width="2.6" stroke-linecap="round"/>'
             '<rect x="40" y="4" width="14" height="18" rx="6" fill="#E8A93A"/></svg>')


def wordmark_v2(fastener, letter, leaf_a, leaf_b, line):
    shifts = [("a", -2), ("m", 3), ("p", -1)]
    spans = "".join(f'<span style="transform:translateY({s*5}px)">{c}</span>' for c, s in shifts)
    sprout = (f'<svg class="sp" width="150" height="130" viewBox="0 0 30 26">'
              f'<path d="M15 26 V12" stroke="{letter}" stroke-width="3.4" stroke-linecap="round"/>'
              f'<path d="M15 15 Q4 14 2 4 Q12 3 15 15 Z" fill="{leaf_a}"/>'
              f'<path d="M15 13 Q20 1 29 2 Q28 13 15 13 Z" fill="{leaf_b}"/></svg>')
    tool = {"jepitan": CLOTHESPIN, "peniti": SAFETYPIN, "popok": MINIDIAPER}[fastener].format(metal=letter if letter != "#FFFFFF" else "#CFE6D3")
    body = (f'<div style="text-align:center">'
            f'<div class="f wm" style="color:{letter}">'
            f'<span class="ll" style="transform:translateY(10px)">l{sprout}</span>{spans}'
            f'<span class="ii" style="transform:translateY(10px)">&#305;<span class="tool">{tool}</span></span>'
            f'<span style="transform:translateY(-10px)">n</span></div>'
            f'<svg width="760" height="110" viewBox="0 0 150 22" style="display:block;margin:20px auto 0">'
            f'<path d="M4 6 Q40 14 75 7 T146 6" fill="none" stroke="{line}" stroke-width="3.5" stroke-linecap="round"/>'
            f'<path d="M8 11 Q40 18 75 11 T142 10" fill="none" stroke="{line}" stroke-width="1.4" stroke-dasharray="3 4" stroke-linecap="round"/>'
            f'</svg></div>')
    tool_top = {"jepitan": "-.1em", "peniti": "-.08em", "popok": "-.16em"}[fastener]
    css = (".wm{font-weight:600;font-size:260px;line-height:1;padding-top:150px}"
           ".wm span{display:inline-block}.ll,.ii{position:relative}"
           ".ll .sp{position:absolute;left:31%;top:-.2em;transform:translateX(-50%)}"
           f".ii .tool{{position:absolute;left:50%;top:{tool_top};line-height:0}}")
    return page(body, css)


ASSETS.update({
    "draf-logo-jepitan":       (wordmark_v2("jepitan", "#1F5C46", "#6DBA82", "#8DBF98", "#E8A93A"), (1500, 1000)),
    "draf-logo-popok":         (wordmark_v2("popok", "#1F5C46", "#6DBA82", "#8DBF98", "#E8A93A"), (1500, 1000)),
    "draf-logo-peniti":        (wordmark_v2("peniti", "#1F5C46", "#6DBA82", "#8DBF98", "#E8A93A"), (1500, 1000)),
})


def trim(src, dst, pad_ratio=0.04):
    im = Image.open(src).convert("RGBA")
    box = im.getchannel("A").getbbox()
    if not box:
        sys.exit(f"empty render: {src}")
    im = im.crop(box)
    pad = int(max(im.size) * pad_ratio)
    out = Image.new("RGBA", (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0))
    out.paste(im, (pad, pad))
    out.save(dst)
    return box, out.size


only = sys.argv[1:]
for name, (html, (w, h)) in ASSETS.items():
    if only and name not in only:
        continue
    html_path = SRC / f"{name}.html"
    html_path.write_text(html, encoding="utf-8")
    raw = TMP / f"{name}.png"
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--default-background-color=00000000", "--force-device-scale-factor=2", "--virtual-time-budget=8000",
                    f"--window-size={w},{h}", f"--screenshot={raw}", html_path.as_uri()],
                   check=True, capture_output=True)
    box, size = trim(raw, OUT / f"{name}.png")
    full = Image.open(raw).size
    touches = box[0] == 0 or box[1] == 0 or box[2] == full[0] or box[3] == full[1]
    print(f"{name}: bbox={box} canvas={full} -> {size}{'  WARNING: touches edge' if touches else ''}")
