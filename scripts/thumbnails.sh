#!/bin/sh
# Rebuild small device screenshots from the already published WebP captures.
set -eu
for id in lash smena sera; do
  convert "assets/$id-preview.webp" -resize 400x -quality 83 "assets/$id-thumb.webp"
done
convert assets/lash-mobile.webp -resize 160x -quality 84 assets/lash-phone.webp
