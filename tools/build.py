"""Build docs/index.html (every guide) and docs/<slug>.html (one page per guide)
from data/exercises.json and animations/*.js. Every page is self-contained. Run: python3 tools/build.py"""
import html, json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((R/"data/exercises.json").read_text())
items = data["exercises"] + data.get("faulty_examples", [])
FIGURE = (R/"animations/figure.js").read_text()
t = html.escape
CSS = """
*{box-sizing:border-box}
body{margin:0;background:#121214;color:#F4F2EC;font:400 16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
main{max-width:760px;margin:0 auto;padding:2rem 1rem 4rem}
h1,h2,h3,b{font-weight:500;margin:0} h1{font-size:26px} h2{font-size:24px;line-height:1.25} h3{font-size:16px;margin:24px 0 8px}
p{margin:0} a{color:#5DCAA5} .soft{color:#B4B2A9}
nav{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0 32px}
nav a{font-size:14px;color:#F4F2EC;text-decoration:none;padding:6px 12px;border-radius:8px;background:#242427}
.ex{padding:0 0 48px;scroll-margin-top:16px}
.stage{position:relative;background:#000;border-radius:16px;overflow:hidden;margin:0 0 16px}
.stage canvas{display:block;width:100%;height:clamp(320px,62vw,460px);touch-action:pan-y;cursor:grab}
.stage .tags{position:absolute;inset:14px 0 auto;display:flex;pointer-events:none;font-size:14px;font-weight:500}
.stage .tags[hidden]{display:none} .tags span{flex:1;text-align:center;color:#5DCAA5} .tags .bad,.bad{color:#F58A89}
.row{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin:12px 0;font-size:14px}
button{font:inherit;font-size:14px;color:#F4F2EC;background:#242427;border:0;border-radius:8px;padding:7px 14px;cursor:pointer}
button:hover{background:#343438} button[aria-pressed=true]{background:#F4F2EC;color:#121214}
button:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid #5DCAA5;outline-offset:2px}
.views{display:flex;gap:6px} label{display:inline-flex;align-items:center;gap:6px}
input[type=range]{width:110px;accent-color:#5DCAA5} input[type=checkbox]{width:16px;height:16px;accent-color:#5DCAA5}
.phase{min-height:3em;font-weight:500} .fix{background:#3A1D1F;border-radius:10px;padding:10px 14px;margin:8px 0 12px;font-size:15px}
.angles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}
.angles div{background:#1C1C1F;border-radius:10px;padding:10px 12px;font-size:13px;color:#B4B2A9}
.angles b{display:block;font-size:20px;color:#F4F2EC;min-height:30px} .angles b span{font-size:12px;white-space:nowrap}
.chip{display:inline-block;background:#242427;border-radius:8px;padding:4px 10px;font-size:14px;margin:0 6px 6px 0}
ol.steps{list-style:none;counter-reset:n;margin:0;padding:0}
ol.steps li{counter-increment:n;position:relative;padding:3px 0 16px 46px}
ol.steps li:before{content:counter(n);position:absolute;left:0;top:0;width:30px;height:30px;line-height:30px;text-align:center;border-radius:50%;background:#242427;font-weight:500;z-index:1}
ol.steps li:not(:last-child):after{content:"";position:absolute;left:14px;top:0;bottom:0;width:2px;background:#242427}
ul{margin:0;padding-left:20px} li{margin:0 0 4px}
"""
def page(title, body):
    return (f'<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'
            f'<title>{t(title)}</title>\n<style>{CSS}</style></head><body><main>\n{body}\n</main></body></html>\n')
def bullets(rows, tag="ul", cls=""):
    return f"<{tag}{cls}>" + "".join(f"<li>{t(x)}</li>" for x in rows) + f"</{tag}>"
def guide(e, link=False):
    s, faulty = e["slug"], "cues" not in e
    toggle = "Show good form beside it" if faulty else "Show common mistake"
    views = "".join(f'<button type="button" data-view="{k}" aria-pressed="{str(i == 0).lower()}">{t(k.capitalize())}</button>' for i, k in enumerate(e["views"]))
    angles = "".join(f'<div><b id="{s}-r{i+1}"></b>{t(x)}</div>' for i, x in enumerate(e["readouts"]))
    out = f'''<section class="ex" id="ex-{s}">
<div class="stage"><canvas id="{s}-stage" role="img" aria-label="Animated figure: {t(e["name"])}"></canvas>
<div class="tags" id="{s}-tags" hidden><span>Correct</span><span class="bad">Mistake</span></div></div>
<h2>{t(e["name"])}</h2>
<p class="soft">{t(e["summary"])}</p>
<div class="row"><button type="button" id="{s}-play">Pause</button><span class="views">{views}</span>
<label>Speed <input type="range" id="{s}-speed" min="0.2" max="1.5" step="0.1" value="0.8"></label></div>
<div class="row"><label><input type="checkbox" id="{s}-mistake"> {toggle}</label>
<label><input type="checkbox" id="{s}-lines"> Show guide lines</label></div>
<p class="phase" id="{s}-phase"></p>
<p class="fix" id="{s}-fix" hidden>{t(e["fix"])}</p>
<div class="angles">{angles}</div>
<h3>Equipment</h3>{"".join(f'<span class="chip">{t(x)}</span>' for x in e["equipment"])}
'''
    if not faulty:
        out += f'<h3>Steps</h3>{bullets(e["steps"], "ol", " class=steps")}<h3>Tips</h3>{bullets(e["cues"])}<h3>Common mistakes</h3>{bullets(e["common_mistakes"])}'
    if link: out += f'<p style="font-size:14px;margin-top:16px"><a href="{s}.html">Open on its own page</a></p>'
    return out + "</section>"
def script(rows):
    return "<script>\n" + FIGURE + "\n" + "\n".join((R/e["file"]).read_text() for e in rows) + "</script>"
def build():
    for e in items:
        (R/f'docs/{e["slug"]}.html').write_text(page(e["name"], '<p style="font-size:14px;margin-bottom:16px"><a href="index.html">All exercises</a></p>' + guide(e) + script([e])))
    nav = "".join(f'<a href="#ex-{e["slug"]}">{t(e["name"])}</a>' for e in items)
    intro = ('<h1>Exercise form guides</h1><p class="soft">Watch each movement from any angle: drag the figure sideways or use the view buttons. '
             'Turn on "Show common mistake" to see the usual error next to good form. Angles come from a simplified model, not from measurements of a person.</p>'
             f'<nav>{nav}</nav>')
    (R/"docs/index.html").write_text(page("Exercise form guides", intro + "\n".join(guide(e, True) for e in items) + script(items)))
    print(f"built docs/index.html and {len(items)} guide pages")
if __name__ == "__main__":
    build()
