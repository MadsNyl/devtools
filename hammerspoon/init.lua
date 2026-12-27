-- Entry point. Hammerspoon puts this folder on package.path, so modules load by
-- path. Add a script under modules/ and require it here.

-- Lets `hs -c "hs.reload()"` work from a terminal.
require("hs.ipc")

local hyper = require("lib.hyper")

require("modules.awake")(hyper)
