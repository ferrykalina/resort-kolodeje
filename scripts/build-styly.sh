#!/bin/sh
# Náhled pěti vzhledů webu do styly-dist/. Záměrně není součástí build-demo.sh, na Vercel se nenahrává.
set -e
sh scripts/build-demo.sh
rm -rf styly-dist
cp -r demo-dist styly-dist
mv styly-dist/index.html styly-dist/soucasna.html
rm -f styly-dist/admin*
node styly/build.mjs styly-dist
