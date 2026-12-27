-- @name Stay Awake
-- @hotkey Caps Lock + W
-- @summary Keep the Mac running with the lid closed: downloads, builds and SSH sessions
-- @summary carry on in your bag. Press again to let it sleep.
--
-- Caps Lock + W toggles "awake" mode: the Mac stays awake even with the lid closed.
-- pmset needs root; install.sh (repo root) adds a NOPASSWD sudoers rule for exactly these two
-- commands (on a nix-darwin Mac it lives in configuration.nix instead).

local toast = require("lib.toast")

local function sleepDisabled()
  local out = hs.execute("/usr/bin/pmset -g")
  return out:match("SleepDisabled%s+1") ~= nil
end

return function(hyper)
  hyper.bind("W", function()
    local enable = not sleepDisabled()
    local _, ok = hs.execute("sudo -n /usr/bin/pmset -a disablesleep " .. (enable and "1" or "0"))
    if not ok then
      hs.alert.show("pmset failed – sudoers rule missing, run install.sh")
    elseif enable then
      toast("awake", "Stay Awake", "On")
    else
      toast("sleepy", "Stay Awake", "Off")
    end
  end)
end
