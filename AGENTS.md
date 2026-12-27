# hammerspoon

Public monorepo of the user's Hammerspoon Lua scripts, cloned to `~/.hammerspoon`
on each Mac by `install.sh` (README has the one-liner). Not deployed anywhere.

## Layout

- `init.lua` — entry point; requires each module.
- `lib/` — shared helpers: `hyper.lua` (Caps Lock → F18 hyper key, `hyper.bind(key, fn)`),
  `toast.lua` (macOS-style pill HUD, `toast(icon, title, subtitle)` with `assets/<icon>.png`).
- `modules/` — one script per feature, each `return function(hyper) … end`.
- `assets/` — images.

## Adding a script

Create `modules/<name>.lua`, require it in `init.lua`, add a row to the README table.
If it needs root, add a narrow NOPASSWD rule in `install.sh` and call it with `sudo -n`.

## This Mac

`~/.hammerspoon` is a home-manager symlink to this folder (`~/Documents/dotfiles/home.nix`);
its pmset sudoers rule lives in `dotfiles/configuration.nix`. Reload with
`hs -c 'hs.reload()'` or the Hammerspoon menu.
