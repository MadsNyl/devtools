#!/usr/bin/env bash
# Sets up this Hammerspoon config on a Mac:
#   curl -fsSL https://raw.githubusercontent.com/MadsNyl/hammerspoon/main/install.sh | bash
# Safe to re-run: it updates an existing clone.
set -euo pipefail

REPO="https://github.com/MadsNyl/hammerspoon.git"
DIR="$HOME/.hammerspoon"

if [[ ! -d /Applications/Hammerspoon.app ]]; then
  command -v brew >/dev/null || { echo "Install Homebrew first: https://brew.sh" >&2; exit 1; }
  brew install --cask hammerspoon
fi

if [[ -L "$DIR" ]]; then
  echo "$DIR is a symlink (dotfiles-managed?) → $(readlink "$DIR"); leaving it alone."
elif [[ -d "$DIR/.git" ]]; then
  git -C "$DIR" pull --ff-only
else
  if [[ -e "$DIR" ]]; then
    backup="$DIR.bak-$(date +%Y%m%d%H%M%S)"
    mv "$DIR" "$backup"
    echo "Moved old config to $backup"
  fi
  git clone "$REPO" "$DIR"
fi

# modules/awake.lua runs pmset through `sudo -n`, so allow exactly these two commands.
if ! sudo -n -l /usr/bin/pmset -a disablesleep 1 >/dev/null 2>&1; then
  echo "Adding sudoers rule for pmset disablesleep (asks for your password)…"
  rule="$(mktemp)"
  echo "$(id -un) ALL=(root) NOPASSWD: /usr/bin/pmset -a disablesleep 0, /usr/bin/pmset -a disablesleep 1" > "$rule"
  sudo visudo -cf "$rule" >/dev/null
  sudo install -m 0440 -o root -g wheel "$rule" /etc/sudoers.d/hammerspoon-pmset
  rm -f "$rule"
fi

if pgrep -xq Hammerspoon; then
  command -v hs >/dev/null && hs -c "hs.reload()" >/dev/null 2>&1 || true
else
  open -a Hammerspoon
fi

echo "Done. Grant Hammerspoon Accessibility access if macOS asks."
