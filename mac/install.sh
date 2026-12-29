#!/bin/bash
# Builds Quiz Pop, installs it to ~/Applications and opens it. Run it again after the quiz bank changes.
set -euo pipefail
cd "$(dirname "$0")/.."

out="build/mac/Quiz Pop.app"
target="$HOME/Applications/Quiz Pop.app"

npx vite build -c mac/vite.config.ts --logLevel warn
rm -rf "$out"
mkdir -p "$out/Contents/MacOS" "$out/Contents/Resources"
cp mac/Info.plist "$out/Contents/Info.plist"
cp -R build/mac/web "$out/Contents/Resources/web"
swiftc -O -swift-version 5 mac/main.swift -o "$out/Contents/MacOS/QuizPop"
codesign --force --sign - "$out"

pkill -x QuizPop && sleep 1 || true
mkdir -p "$HOME/Applications"
rm -rf "$target"
cp -R "$out" "$target"
open "$target"
echo "Installed. Look for the question bubble in your menu bar."
