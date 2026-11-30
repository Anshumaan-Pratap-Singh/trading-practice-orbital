#!/bin/sh
set -e
cd "$(dirname "$0")"
python3 content/build.py
cp src/ma.css dist/ma.css
cp src/anim.js dist/anim.js
cp src/sw.js src/manifest.webmanifest src/frac.js dist/
mkdir -p dist/icons && cp src/icons/icon-192.png src/icons/icon-512.png src/icons/icon-maskable.png src/icons/apple-touch-icon.png dist/icons/
cp node_modules/pdfjs-dist/build/pdf.min.mjs dist/pdf.min.mjs
cp node_modules/pdfjs-dist/build/pdf.worker.min.mjs dist/pdf.worker.min.mjs
node_modules/.bin/esbuild src/app.jsx --bundle --minify --format=iife --target=es2019 --jsx=automatic --loader:.json=json --define:process.env.NODE_ENV='"production"' --outfile=dist/app.js --log-level=warning
ls -la dist/app.js
