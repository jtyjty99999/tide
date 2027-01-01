#!/bin/zsh
set -eu
cd "$(dirname "$0")"
app="潮间日记.app"
dest="$app/Contents"
mkdir -p "$dest/MacOS" "$dest/Resources/assets"
cp Info.plist "$dest/"
cp index.html style.css graphics.js coastLayers.js scenery.js motion.js quests.js expeditions.js story.js weather.js world.js records.js forecast.js journal.js wildlife.js camera.js house.js supplies.js specimens.js marineMotion.js expansion.js museum.js soundscape.js game.js "$dest/Resources/"
mkdir -p "$dest/Resources/sound"
cp sound/*.js "$dest/Resources/sound/"
cp assets/*.png assets/*.webp "$dest/Resources/assets/"
mkdir -p "$dest/Resources/mobile/assets"
mkdir -p "$dest/Resources/desktop/textures"
cp desktop/textures/*.js "$dest/Resources/desktop/textures/"
cp mobile-hd.css "$dest/Resources/"
cp mobile/mobile.css "$dest/Resources/mobile/"
mkdir -p "$dest/Resources/mobile/hd"
cp mobile/hd/*.webp "$dest/Resources/mobile/hd/"
cp mobile/assets/*.png "$dest/Resources/mobile/assets/"
tempdir="$(mktemp -d)"
icons="$tempdir/TideDiary.iconset"
mkdir -p "$icons"
for sz in 16 32 128 256 512; do
    sips -z "$sz" "$sz" assets/hero.png --out "$icons/icon_${sz}x${sz}.png" >/dev/null
    sips -z "$((2*sz))" "$((2*sz))" assets/hero.png --out "$icons/icon_${sz}x${sz}@2x.png" >/dev/null
done
iconutil -c icns "$icons" -o "$dest/Resources/TideDiary.icns"
swiftc -parse-as-library -module-cache-path "$tempdir/modules" App.swift -o "$dest/MacOS/TideDiary"
codesign --force --sign - "$app"
codesign --verify --strict "$app"
