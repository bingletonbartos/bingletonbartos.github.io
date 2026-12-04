#!/bin/bash
cd "$(dirname "$0")"
if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 is required to host the DILLION Wi-Fi lobbies."
  echo "Install it from https://www.python.org/downloads/macos/ and run this again."
  read -r -p "Press Return to close..."
  exit 1
fi
python3 server.py
