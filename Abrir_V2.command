#!/bin/zsh
cd /Users/emiliojoserojas/geometrica-web-v2 || exit 1
if [ ! -d node_modules ]; then
  npm ci || exit 1
fi
if ! curl -fsS http://localhost:4322/ >/dev/null 2>&1; then
  ./node_modules/.bin/astro dev --background --port 4322 || exit 1
fi
open http://localhost:4322/
