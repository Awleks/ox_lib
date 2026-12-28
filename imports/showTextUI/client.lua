--[[
    https://github.com/overextended/ox_lib

    This file is licensed under LGPL-3.0 or higher <https://www.gnu.org/licenses/lgpl-3.0.en.html>

    Copyright © 2025 Linden <https://github.com/thelindat>
]]

-- Runs in the script that shows the text, because only that script knows its own points and zones.

local maxDistance = 5.0

---Where the prompt most likely belongs: the closest point, or the smallest zone the player stands in.
---@return vector3?
local function findCoords()
    local points = rawget(lib, 'points')
    local point = type(points) == 'table' and points.getClosestPoint()

    if point and point.currentDistance and point.currentDistance <= maxDistance then return point.coords end

    local zones = rawget(lib, 'zones')
    local nearby = type(zones) == 'table' and zones.getNearbyZones()

    if not nearby then return end

    local coords
    local size = maxDistance

    for i = 1, #nearby do
        local zone = nearby[i]

        -- The middle of a big zone says nothing about where the thing is.
        if zone.insideZone and zone.radius and zone.radius <= size then
            size = zone.radius
            coords = zone.coords
        end
    end

    return coords
end

---@param text string
---@param options? TextUIOptions
function lib.showTextUI(text, options)
    if not options?.coords then
        local coords = findCoords()

        if coords then
            -- A copy, because scripts reuse one options table for many places.
            local copy = { coords = coords }

            if options then
                for k, v in pairs(options) do copy[k] = v end
            end

            options = copy
        end
    end

    return exports.ox_lib:showTextUI(text, options)
end

return lib.showTextUI
