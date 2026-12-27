# devtools

The dev tools I use, my [Hammerspoon](https://www.hammerspoon.org) scripts, and a
one-command Mac setup. See it all at https://devtools.madsnylund.no

## Install

```sh
curl -fsSL https://raw.githubusercontent.com/MadsNyl/devtools/main/install.sh | bash
```

Clones this repo to `~/.devtools`, installs Hammerspoon (Homebrew) if needed, links
`~/.hammerspoon` to `~/.devtools/hammerspoon`, adds the sudoers rule `awake` needs, and
starts Hammerspoon. Re-run it to update.

## Hammerspoon scripts

| Hotkey         | Script                          | What it does                                              |
| -------------- | ------------------------------- | --------------------------------------------------------- |
| Caps Lock + W  | `hammerspoon/modules/awake.lua` | Toggles staying awake with the lid closed (`pmset disablesleep`). |

Caps Lock is a hyper key (`hammerspoon/lib/hyper.lua`); tapping it alone still toggles Caps Lock.

Awake mode survives reboots, so turn it off before the Mac goes in a bag.
