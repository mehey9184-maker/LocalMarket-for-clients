"""Build the offline single-file review copy. Python standard library only."""
from pathlib import Path
import base64, json, re
root=Path(__file__).resolve().parent
assets={p.name:"data:"+("font/woff" if p.suffix==".woff" else "image/webp")+";base64,"+base64.b64encode(p.read_bytes()).decode() for p in sorted((root/"assets").iterdir()) if p.suffix in (".woff",".webp")}
read=lambda f:(root/"src"/f).read_text()
css=re.sub(r'FONT(400|700)',lambda m:assets.pop(m[1]+'.woff'),read("style.css"))
js="\n".join(read(f+".js") for f in ["domain","shell","enhancements","app","discovery","bargain","commerce","private","activity","repeat"])
# Use a single approved vector source for the inline mark and offline favicon.
mark=(root/"assets"/"brand"/"localmarket-mark.svg").read_text().strip()
inline_mark=re.sub(r"<svg[^>]*>",'<svg width="37" height="40" viewBox="0 0 64 64" aria-hidden="true" focusable="false" data-brand-mark="market-smile-sparkle">',mark,count=1)
inline_mark=re.sub(r"<title>.*?</title>","",inline_mark,count=1)
favicon="data:image/svg+xml;base64,"+base64.b64encode(mark.encode()).decode()
js=js.replace("BRAND_MARK_HERE",inline_mark)
loader_mark=re.sub(r"<svg[^>]*>",'<svg class="lm-loader-mark" width="144" height="144" viewBox="0 0 64 64" aria-hidden="true" focusable="false">',mark,count=1)
loader_mark=re.sub(r"<title>.*?</title>","",loader_mark,count=1)
loader_mark=loader_mark.replace('<g fill="#FFCE59">','<g class="lm-loader-eyes" fill="#FFCE59">',1)
html=read("template.html").replace("LOADER_MARK_HERE",loader_mark).replace("BRAND_FAVICON_HERE",favicon).replace("STYLE_HERE",css).replace("JS_HERE","const media="+json.dumps(assets)+";\n"+js)
(root/"LocalMarket.html").write_text(html)

