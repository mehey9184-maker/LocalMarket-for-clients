"""Build the offline single-file review copy. Python standard library only."""
from pathlib import Path
import base64, json, re
root=Path(__file__).resolve().parent
assets={p.name:"data:"+("font/woff" if p.suffix==".woff" else "image/webp")+";base64,"+base64.b64encode(p.read_bytes()).decode() for p in sorted((root/"assets").iterdir()) if p.suffix in (".woff",".webp")}
read=lambda f:(root/"src"/f).read_text()
css=re.sub(r'FONT(400|700)',lambda m:assets.pop(m[1]+'.woff'),read("style.css"))
js="\n".join(read(f+".js") for f in ["domain","shell","app","discovery","bargain","commerce","private"])
html=read("template.html").replace("STYLE_HERE",css).replace("JS_HERE","const media="+json.dumps(assets)+";\n"+js)
(root/"LocalMarket.html").write_text(html)

