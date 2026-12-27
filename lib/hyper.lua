-- @name Hyper key
-- @summary Caps Lock becomes a modifier for every hotkey here. A plain tap still toggles Caps Lock.
--
-- Caps Lock becomes a "hyper" key: remap it to F18 (resets on reboot, so redo it
-- on every load) and treat F18 as a modifier held down for bound hotkeys.
-- A plain tap with no hyper hotkey still toggles Caps Lock as usual.
hs.execute([[/usr/bin/hidutil property --set '{"UserKeyMapping":[{"HIDKeyboardModifierMappingSrc":0x700000039,"HIDKeyboardModifierMappingDst":0x70000006D}]}']])

local modal = hs.hotkey.modal.new()
local used = false

hs.hotkey.bind({}, "f18", function()
  used = false
  modal:enter()
end, function()
  modal:exit()
  if not used then hs.hid.capslock.toggle() end
end)

local M = {}

-- Binds Caps Lock + key to fn.
function M.bind(key, fn)
  modal:bind({}, key, function()
    used = true
    fn()
  end)
end

return M
