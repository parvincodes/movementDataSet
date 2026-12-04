"""Build docs/index.html (gallery) and docs/<slug>.html (one page per animation)
from data/exercises.json and the fragments in animations/. Run: python3 tools/build.py"""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((R/"data/exercises.json").read_text())
items = data["exercises"] + data.get("faulty_examples", [])
HEAD = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<style>
body{{margin:0;background:#fff;color:#2C2C2A;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.5}}
main{{max-width:760px;margin:0 auto;padding:2rem 1rem 4rem}}
button{{font:inherit;font-size:14px;padding:6px 14px;border:0.5px solid #B4B2A9;border-radius:8px;background:transparent;color:#2C2C2A;cursor:pointer}}
button:hover{{background:#F1EFE8}}
input[type=range]{{accent-color:#1D9E75}} input[type=checkbox]{{accent-color:#E24B4A}}
a{{color:#185FA5}}
</style></head><body><main>
"""
TAIL = "</main></body></html>\n"
def cues_html(e):
    if "cues" not in e: return f'<p style="font-size:14px;color:#5F5E5A;">{e.get("description","")}</p>'
    c = "".join(f"<li>{x}</li>" for x in e["cues"]); m = "".join(f"<li>{x}</li>" for x in e["common_mistakes"])
    return (f'<details style="margin:12px 0 0;font-size:14px;"><summary style="cursor:pointer;color:#5F5E5A;">Cues and common mistakes</summary>'
            f'<p style="margin:8px 0 4px;font-weight:500;color:#0F6E56;">Cues</p><ul style="margin:0;">{c}</ul>'
            f'<p style="margin:8px 0 4px;font-weight:500;color:#A32D2D;">Common mistakes</p><ul style="margin:0;">{m}</ul></details>')
nav = "".join(f'<a href="#ex-{"valgus" if e["slug"]=="squat-valgus" else e["slug"]}" style="font-size:14px;text-decoration:none;padding:6px 10px;border:0.5px solid #D3D1C7;border-radius:8px;">{e["name"]}</a>' for e in items)
sections = []
for e in items:
    frag = (R/e["file"]).read_text()
    sections.append(f'<div style="padding:2rem 0;border-top:0.5px solid #D3D1C7;">{frag}{cues_html(e)}'
                    f'<p style="font-size:13px;margin:8px 0 0;"><a href="{e["slug"]}.html">Open on its own page</a></p></div>')
    (R/f'docs/{e["slug"]}.html').write_text(HEAD.format(title=e["name"]) + '<p style="font-size:14px;"><a href="index.html">All exercises</a></p>' + frag + cues_html(e) + TAIL)
intro = ('<h1 style="font-size:22px;font-weight:500;margin:0 0 4px;">Exercise form animations</h1>'
         '<p style="font-size:15px;color:#5F5E5A;margin:0 0 16px;">Stick-figure animations of correct form. Teal lines show alignment cues; turn on "Show common mistake" for a dashed red ghost of the typical error. Angles are a simplified model, not measured data.</p>'
         f'<nav style="display:flex;flex-wrap:wrap;gap:8px;margin:0 0 1rem;">{nav}</nav>')
(R/"docs/index.html").write_text(HEAD.format(title="Exercise form animations") + intro + "\n".join(sections) + TAIL)
print(f"built docs/index.html and {len(items)} standalone pages")
