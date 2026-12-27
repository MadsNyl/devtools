# hammerspoon

Public monorepo of the user's Hammerspoon Lua scripts, cloned to `~/.hammerspoon`
on each Mac by `install.sh` (README has the one-liner). `site/` is the landing page at
https://hammerspoon.madsnylund.no, deployed by `../infra` (`src/projects/hammerspoon.ts`).

## Layout

- `init.lua` — entry point; requires each module.
- `lib/` — shared helpers: `hyper.lua` (Caps Lock → F18 hyper key, `hyper.bind(key, fn)`),
  `toast.lua` (macOS-style pill HUD, `toast(icon, title, subtitle)` with `assets/<icon>.png`).
- `modules/` — one script per feature, each `return function(hyper) … end`.
- `assets/` — images (the toast icons; the site imports them too).
- `site/` — landing page: Vite + `effect/ui` (Effect 4.2, same setup as `../vault`), Tailwind 4,
  Hugeicons, Geist. One light theme (white + blue, no top bar), all in `site/src/App.ts`. Script cards come from the Lua
  files at build time (`site/src/scripts.ts` globs `modules/` and `lib/`), so it never
  needs a manual update for a new script. The hero demo plays the real toast; W toggles it.

Each Lua file opens with tags the site reads, then a `--` line:

```lua
-- @name Stay Awake
-- @hotkey Caps Lock + W        (modules only; `+` separates keycaps)
-- @summary One or more lines,
-- @summary joined with spaces.
--
```

## Adding a script

Create `modules/<name>.lua` with the tags above, require it in `init.lua`, add a row to the
README table, then redeploy the site (`cd ../infra && bun run deploy`).
If it needs root, add a narrow NOPASSWD rule in `install.sh` and call it with `sudo -n`.

## This Mac

`~/.hammerspoon` is a home-manager symlink to this folder (`~/Documents/dotfiles/home.nix`);
its pmset sudoers rule lives in `dotfiles/configuration.nix`. Reload with
`hs -c 'hs.reload()'` or the Hammerspoon menu.

## Site

```sh
cd site && bun install
bun run dev                       # :5173
bun run typecheck && bun run build
```
