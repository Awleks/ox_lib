--[[
    https://github.com/overextended/ox_lib

    This file is licensed under LGPL-3.0 or higher <https://www.gnu.org/licenses/lgpl-3.0.en.html>

    Copyright © 2025 Linden <https://github.com/thelindat>
]]

---@class TextUIOptions
---@field position? 'right-center' | 'left-center' | 'top-center' | 'bottom-center';
---@field icon? string | {[1]: IconProp, [2]: string};
---@field iconColor? string;
---@field style? string | table;
---@field alignIcon? 'top' | 'center';
---@field progress? number How far a key is held, from 0 to 100. Send it again with the same text to move it.
---@field coords? vector3 What the text is about, for looks that point at it. Found by itself for lib.points and small lib.zones.

local isOpen = false
local currentText
local currentCoords
local wantsPoint = false
local isFollowing = false
local lastX, lastY

---Tells the UI where on the screen the thing is, or false when it is unknown or out of view.
---@param force? boolean
local function sendPoint(force)
    local onScreen, x, y = false, nil, nil

    if currentCoords then
        onScreen, x, y = GetScreenCoordFromWorldCoord(currentCoords.x, currentCoords.y, currentCoords.z)
    end

    if not onScreen then x, y = nil, nil end
    if not force and x == lastX and y == lastY then return end

    lastX, lastY = x, y

    SendNUIMessage({ action = 'textUiPoint', data = x and { x = x, y = y } or false })
end

-- Runs every frame, but only while a look that points is showing something with a known place.
local function follow()
    if isFollowing or not (wantsPoint and isOpen and currentCoords) then return end

    isFollowing = true

    CreateThread(function()
        while wantsPoint and isOpen and currentCoords do
            sendPoint()
            Wait(0)
        end

        isFollowing = false

        -- Still open, but the place is no longer known.
        if wantsPoint and isOpen then sendPoint() end
    end)
end

RegisterNUICallback('textUiFollow', function(data, cb)
    cb(1)
    wantsPoint = data == true

    if wantsPoint and isOpen then
        sendPoint(true)
        follow()
    end
end)

---@param text string
---@param options? TextUIOptions
function lib.showTextUI(text, options)
    currentCoords = options?.coords

    if currentText == text and not options?.progress then return follow() end

    if not options then options = {} end

    options.text = text
    currentText = text

    -- First, so the text never shows up in the old place.
    if wantsPoint then sendPoint(true) end

    SendNUIMessage({
        action = 'textUi',
        data = options
    })

    isOpen = true
    follow()
end

function lib.hideTextUI()
    SendNUIMessage({
        action = 'textUiHide'
    })

    isOpen = false
    currentText = nil
end

---@return boolean, string | nil
function lib.isTextUIOpen()
    return isOpen, currentText
end
