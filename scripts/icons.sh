#!/bin/sh
set -eu
cp favicon.svg assets/icon.svg
for size in 16 32 48 96 180; do
  case "$size" in
    180) target=apple-touch-icon.png ;;
    *) target="favicon-$size.png" ;;
  esac
  inkscape assets/icon.svg --export-width="$size" --export-height="$size" --export-filename="assets/$target"
done
convert assets/favicon-16.png assets/favicon-32.png assets/favicon-48.png favicon.ico
