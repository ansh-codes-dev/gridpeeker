#!/usr/bin/env bash
set -e
mkdir -p dist

python3 - << 'EOF'
import re, urllib.parse

with open("src/main.js", "r", encoding="utf-8") as f:
    code = f.read()

code = re.sub(r'(?<!:)//.*', '', code)
code = re.sub(r'/\*[\s\S]*?\*/', '', code)
code = re.sub(r'\s+', ' ', code).strip()

bookmarklet = "javascript:" + urllib.parse.quote(code, safe="();{},:=+-*/[]!.<>'\"_?$")
with open("dist/bookmarklet.txt", "w", encoding="utf-8") as out:
    out.write(bookmarklet)

print(f"Built dist/bookmarklet.txt ({len(bookmarklet)} chars)")
EOF
