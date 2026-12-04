#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")/source/tools"
npm install --no-audit --no-fund
npm run build
printf '\nBuild complete. Open ../index.html at the project root.\n'
