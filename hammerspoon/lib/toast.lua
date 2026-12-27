-- @name Toast
-- @summary A pill HUD that slides out from under the notch, like the native Focus and Night Shift toasts.
--
-- Pill-shaped HUD mimicking the native macOS Focus / Night Shift toast.
local hud
local hudTimer
local hudAnim

-- Height of the camera notch; hs.screen can't read safeAreaInsets, and only the
-- built-in display has one.
local function notchHeight(screen)
  return screen:name():match("Built%-in") and 32 or 0
end

-- Slides the HUD between y positions while fading, with an ease-out curve.
local function animate(fromY, toY, fromAlpha, toAlpha, duration, done)
  if hudAnim then hudAnim:stop() end
  local start = hs.timer.secondsSinceEpoch()
  hudAnim = hs.timer.doEvery(1 / 60, function()
    local t = math.min((hs.timer.secondsSinceEpoch() - start) / duration, 1)
    local e = 1 - (1 - t) ^ 3
    local f = hud:frame()
    hud:topLeft({ x = f.x, y = fromY + (toY - fromY) * e })
    hud:alpha(fromAlpha + (toAlpha - fromAlpha) * e)
    if t >= 1 then
      hudAnim:stop()
      if done then done() end
    end
  end)
end

-- Shows assets/<icon>.png with a title and subtitle, then slides away.
return function(icon, title, subtitle)
  if hudTimer then hudTimer:stop() end
  if hudAnim then hudAnim:stop() end
  if hud then hud:delete() end

  -- p pads the canvas so the pill's shadow isn't clipped at its edges.
  local w, h, p = 230, 56, 20
  local main = hs.screen.mainScreen()
  local screen = main:fullFrame()
  local hiddenY = screen.y - h - 2 * p
  local shownY = screen.y + notchHeight(main) + 8 - p
  hud = hs.canvas.new({ x = screen.x + (screen.w - w) / 2 - p, y = hiddenY, w = w + 2 * p, h = h + 2 * p })
  hud:level(hs.canvas.windowLevels.overlay)
  hud:behavior({ "canJoinAllSpaces", "stationary", "transient" })
  hud:appendElements(
    {
      type = "rectangle",
      roundedRectRadii = { xRadius = h / 2, yRadius = h / 2 },
      fillColor = { red = 0.14, green = 0.14, blue = 0.15, alpha = 0.96 },
      strokeColor = { white = 1, alpha = 0.14 },
      strokeWidth = 1,
      frame = { x = p + 0.5, y = p + 0.5, w = w - 1, h = h - 1 },
      shadow = { blurRadius = 12, color = { alpha = 0.35 }, offset = { h = -3, w = 0 } },
      withShadow = true,
    },
    {
      type = "image",
      image = hs.image.imageFromPath(hs.configdir .. "/assets/" .. icon .. ".png"),
      frame = { x = p + 10, y = p + (h - 40) / 2, w = 40, h = 40 },
    },
    {
      type = "text",
      text = hs.styledtext.new(title, {
        font = { name = ".AppleSystemUIFontBold", size = 15 },
        color = { white = 1 },
        paragraphStyle = { alignment = "center" },
      }),
      frame = { x = p + 40, y = p + 9, w = w - 64, h = 20 },
    },
    {
      type = "text",
      text = hs.styledtext.new(subtitle, {
        font = { name = ".AppleSystemUIFont", size = 13 },
        color = { white = 1, alpha = 0.55 },
        paragraphStyle = { alignment = "center" },
      }),
      frame = { x = p + 40, y = p + 29, w = w - 64, h = 18 },
    }
  )
  hud:alpha(0)
  hud:show()
  animate(hiddenY, shownY, 0, 1, 0.35)
  hudTimer = hs.timer.doAfter(1.8, function()
    animate(shownY, hiddenY, 1, 0, 0.3, function() hud:hide() end)
  end)
end
