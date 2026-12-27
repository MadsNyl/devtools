# hammerspoon

My [Hammerspoon](https://www.hammerspoon.org) scripts. Showcase: https://hammerspoon.madsnylund.no

## Install

```sh
curl -fsSL https://raw.githubusercontent.com/MadsNyl/hammerspoon/main/install.sh | bash
```

Installs Hammerspoon (Homebrew) if needed, clones this repo to `~/.hammerspoon`,
adds the sudoers rule `awake` needs, and starts Hammerspoon. Re-run it to update.

## Scripts

| Hotkey         | Script              | What it does                                              |
| -------------- | ------------------- | --------------------------------------------------------- |
| Caps Lock + W  | `modules/awake.lua` | Toggles staying awake with the lid closed (`pmset disablesleep`). |

Caps Lock is a hyper key (`lib/hyper.lua`); tapping it alone still toggles Caps Lock.

Awake mode survives reboots, so turn it off before the Mac goes in a bag.
