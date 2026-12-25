#!/usr/bin/env python3
"""把 index.html + css + js 打包成单文件 HTML（纯静态，双击可用）。"""
import pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "css/style.css").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="css/style.css">',
                    "<style>\n" + css + "\n</style>")
for js in ["js/calc.js", "js/xlsx.js", "js/app.js"]:
    code = (root / js).read_text(encoding="utf-8")
    html = html.replace(f'<script src="{js}"></script>',
                        "<script>\n" + code + "\n</script>")
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root / "HGDSJ-计算器-单文件版.html"
out.write_text(html, encoding="utf-8")
print(out, len(html.encode("utf-8")), "bytes")
