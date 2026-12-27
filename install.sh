#!/usr/bin/env bash
# Sets up my dev tools config on a Mac:
#   curl -fsSL https://raw.githubusercontent.com/MadsNyl/devtools/main/install.sh | bash
# Safe to re-run: it updates an existing clone.
set -euo pipefail

REPO="https://github.com/MadsNyl/devtools.git"
DIR="$HOME/.devtools"

if [[ -d "$DIR/.git" ]]; then
  git -C "$DIR" pull --ff-only
else
  git clone "$REPO" "$DIR"
fi

# ---------- Hammerspoon ----------

if [[ ! -d /Applications/Hammerspoon.app ]]; then
  command -v brew >/dev/null || { echo "Install Homebrew first: https://brew.sh" >&2; exit 1; }
  brew install --cask hammerspoon
fi

HS="$HOME/.hammerspoon"
if [[ -L "$HS" && "$(readlink "$HS")" == "$DIR/hammerspoon" ]]; then
  :
elif [[ -L "$HS" && "$(readlink "$HS")" == /nix/store/* ]]; then
  echo "$HS is managed by home-manager; leaving it alone."
else
  if [[ -e "$HS" || -L "$HS" ]]; then
    backup="$HS.bak-$(date +%Y%m%d%H%M%S)"
    mv "$HS" "$backup"
    echo "Moved old Hammerspoon config to $backup"
  fi
  ln -s "$DIR/hammerspoon" "$HS"
fi

# hammerspoon/modules/awake.lua runs pmset through `sudo -n`, so allow exactly these two commands.
if ! sudo -n -l /usr/bin/pmset -a disablesleep 1 >/dev/null 2>&1; then
  echo "Adding sudoers rule for pmset disablesleep (asks for your password)…"
  rule="$(mktemp)"
  echo "$(id -un) ALL=(root) NOPASSWD: /usr/bin/pmset -a disablesleep 0, /usr/bin/pmset -a disablesleep 1" > "$rule"
  sudo visudo -cf "$rule" >/dev/null
  sudo install -m 0440 -o root -g wheel "$rule" /etc/sudoers.d/hammerspoon-pmset
  rm -f "$rule"
fi

if pgrep -xq Hammerspoon; then
  command -v hs >/dev/null && perl -e 'alarm 5; exec @ARGV' hs -c "hs.reload()" >/dev/null 2>&1 || true
else
  open -a Hammerspoon
fi

echo "Done. Grant Hammerspoon Accessibility access if macOS asks."
