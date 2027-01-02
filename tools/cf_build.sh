#!/bin/bash
# Cloudflare Pages: build command «bash tools/cf_build.sh», output directory «_site».
# Only what the site serves goes there (the same list as .vercelignore), plus the headers and redirects of vercel.json.
set -e
rm -rf _site; mkdir _site
tar cf - --exclude=./_site --exclude=./.git --exclude=./.github --exclude=./.vercelignore --exclude=./.gitignore --exclude=./dist --exclude=./src --exclude=./tools --exclude=./supabase --exclude=./shots --exclude=./snd/radio --exclude=./beta --exclude=./_tx --exclude=./node_modules --exclude=./vercel.json --exclude='./*.md' --exclude='*.zip' . | tar xf - -C _site
{ for p in /fonts/\* /lib/\* /img/\* /snd/\* /skins.css /pages.css /cold.js /cold.css /en.js /ru.js /news.js /app.js /app.css /app2.css; do printf '%s\n  Cache-Control: public, max-age=31536000, immutable\n' "$p"; done
  # security headers for every page; Telegram and the game portals may show the game in a frame, nobody else may
  printf '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Strict-Transport-Security: max-age=31536000\n  Permissions-Policy: camera=(), geolocation=(), payment=(), usb=(), microphone=(self)\n'
  printf "  Content-Security-Policy: frame-ancestors 'self' https://*.telegram.org https://*.crazygames.com https://*.playgama.com https://*.gamemonetize.com https://*.gamemonetize.co https://*.gamedistribution.com https://*.itch.io; base-uri 'self'; object-src 'none'\n"
  printf '/sw.js\n  Cache-Control: no-cache\nhttps://:project.pages.dev/*\n  X-Robots-Tag: noindex\n'; } > _site/_headers
printf '/beta / 302\n/beta/* / 302\n/u/:nick /?u=:nick 302\n/uk/zadacha-dnya/* /uk/statti/zadachi-z-nardiv/ 301\n/ru/zadacha-dnya/* /ru/ 301\n/ru/pravila/* /ru/ 301\n/en/daily-puzzle/* /en/articles/nardy-puzzles/ 301\n/ka/puzzle/* /ka/ 301\n/ka/rules/* /ka/ 301\n/hy/puzzle/* /hy/ 301\n/hy/rules/* /hy/ 301\n' > _site/_redirects
echo "files: $(find _site -type f | wc -l), $(du -sh _site | cut -f1)"; find _site -type f -size +24M
