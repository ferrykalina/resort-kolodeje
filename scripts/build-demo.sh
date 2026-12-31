#!/bin/sh
# Statická ukázka webu (Vercel): stejný front-end, ukázková obsazenost, nic se neodesílá.
set -e
rm -rf demo-dist
cp -r public demo-dist
sed -i.bak 's#^<title>#<meta name="demo" content="1">\n<meta name="robots" content="noindex,nofollow">\n&#' demo-dist/index.html
rm demo-dist/index.html.bak
grep -q 'name="demo"' demo-dist/index.html
[ -f styly/build.mjs ] && node styly/build.mjs demo-dist
