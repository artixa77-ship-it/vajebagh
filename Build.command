#!/bin/zsh
set -e
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) < 24 ? 1 : 0)' 2>/dev/null; then
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  if [[ -s "$NVM_DIR/nvm.sh" ]]; then
    source "$NVM_DIR/nvm.sh"
    nvm use 24
  fi
fi
if ! command -v npm >/dev/null; then
  echo 'Install Node.js 24 and run again.'
  exit 1
fi
if [[ ! -x node_modules/.bin/vite || ! -d node_modules/@electron/packager || package-lock.json -nt node_modules/.package-lock.json ]]; then
  npm ci --include=optional
fi
npm run desktop
open release
