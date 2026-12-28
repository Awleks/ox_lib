--[[
    https://github.com/overextended/ox_lib

    This file is licensed under LGPL-3.0 or higher <https://www.gnu.org/licenses/lgpl-3.0.en.html>

    Copyright © 2025 Linden <https://github.com/thelindat>
]]

local isOpen = false
local uiReady = false

---Job and gang names, so a server theme can have its own look for each.
---@type { job?: string, gang?: string }
local groups = {}

local function sendGroups()
    if not uiReady then return end

    local list = {}

    for _, name in pairs(groups) do list[#list + 1] = name end

    SendNUIMessage({ action = 'loadTheme', data = { groups = list } })
end

---@param kind 'job' | 'gang'
---@param data? { name?: string }
local function setGroup(kind, data)
    groups[kind] = type(data) == 'table' and data.name or nil
    sendGroups()
end

local function loadPlayerData()
    local ok, data = pcall(function()
        if GetResourceState('es_extended') == 'started' then
            return exports.es_extended:getSharedObject().GetPlayerData()
        elseif GetResourceState('qbx_core') == 'started' then
            return exports.qbx_core:GetPlayerData()
        elseif GetResourceState('qb-core') == 'started' then
            return exports['qb-core']:GetCoreObject().Functions.GetPlayerData()
        end
    end)

    if not ok or type(data) ~= 'table' then return end

    setGroup('job', data.job)
    setGroup('gang', data.gang)
end

RegisterNetEvent('esx:playerLoaded', function(data) setGroup('job', data?.job) end)
RegisterNetEvent('esx:setJob', function(job) setGroup('job', job) end)
RegisterNetEvent('QBCore:Client:OnPlayerLoaded', loadPlayerData)
RegisterNetEvent('QBCore:Client:OnJobUpdate', function(job) setGroup('job', job) end)
RegisterNetEvent('QBCore:Client:OnGangUpdate', function(gang) setGroup('gang', gang) end)

RegisterNUICallback('themeReady', function(_, cb)
    cb(1)
    uiReady = true

    SendNUIMessage({
        action = 'loadTheme',
        data = {
            player = GetResourceKvpString('theme') or '',
            server = GlobalState['ox_lib:theme'] or '',
        }
    })

    loadPlayerData()
end)

AddStateBagChangeHandler('ox_lib:theme', 'global', function(_, _, value)
    if uiReady then SendNUIMessage({ action = 'loadTheme', data = { server = value or '' } }) end
end)

RegisterNUICallback('themeSave', function(data, cb)
    cb(1)

    if type(data) == 'string' then SetResourceKvp('theme', data) end
end)

RegisterNUICallback('themeSaveServer', function(data, cb)
    cb(lib.callback.await('ox_lib:saveTheme', false, data) == true)
end)

RegisterNUICallback('closeTheme', function(_, cb)
    cb(1)

    if not isOpen then return end

    isOpen = false
    lib.resetNuiFocus()
end)

---@type table?
local targetTheme

---What ox_target needs to look like the menus: list, eye, pointer, keys, accent and the CSS values.
---Nil until the page has loaded. The event `ox_lib:themeChanged` sends the same table after every change.
---@return table?
function lib.getTheme()
    return targetTheme
end

RegisterNUICallback('themeTarget', function(data, cb)
    cb(1)
    targetTheme = data
    TriggerEvent('ox_lib:themeChanged', data)
end)

---The normal ox_target has no looks to pick, so its page stays away.
local function hasTarget()
    return GetResourceState('ox_target') == 'started' and GetResourceMetadata('ox_target', 'ox_target_theme', 0) == 'yes'
end

RegisterCommand('theme', function(_, args)
    if isOpen then return end

    -- Only shows the page. The server checks again before it saves anything.
    local admin = lib.callback.await('ox_lib:checkPlayerAce', false, 'command.servertheme')

    if isOpen then return end

    isOpen = true
    lib.setNuiFocus(false)
    SendNUIMessage({ action = 'loadTheme', data = { admin = admin and true or false, target = hasTarget() } })
    SendNUIMessage({ action = 'openTheme', data = args[1] == 'target' and hasTarget() and 'target' or true })
end)

-- shortcut: live effects read GTA V natives, so RedM only gets the still themes.
if cache.game ~= 'fivem' then
    return RegisterNUICallback('themeNeeds', function(_, cb) cb(1) end)
end

-- shortcut: factory paints by colour family, because the game has no native for their exact shade.
-- Each entry is the last paint index of its family.
local paints = {
    { 26, '#9AA0A6' }, { 35, '#D6242B' }, { 36, '#F27D20' }, { 37, '#C2944F' }, { 38, '#F27D20' }, { 40, '#D6242B' },
    { 41, '#F27D20' }, { 42, '#FFCF20' }, { 48, '#C6302E' }, { 59, '#2E8B4F' }, { 70, '#2F6FD0' }, { 72, '#7A4BC2' },
    { 87, '#2F6FD0' }, { 91, '#FFCF20' }, { 92, '#98D223' }, { 110, '#A9835B' }, { 122, '#F0F0F0' }, { 124, '#F27D20' },
    { 125, '#2E8B4F' }, { 126, '#FFCF20' }, { 127, '#2F6FD0' }, { 128, '#5B8C4A' }, { 129, '#A9835B' }, { 130, '#F27D20' },
    { 132, '#F0F0F0' }, { 133, '#6B7A3A' }, { 134, '#FFFFFF' }, { 137, '#F21F99' }, { 138, '#F27D20' }, { 139, '#2E8B4F' },
    { 141, '#2F6FD0' }, { 142, '#7A4BC2' }, { 143, '#D6242B' }, { 144, '#5B8C4A' }, { 145, '#7A4BC2' }, { 146, '#2F6FD0' },
    { 147, '#9AA0A6' }, { 149, '#7A4BC2' }, { 150, '#D6242B' }, { 155, '#6B7A3A' }, { 156, '#9AA0A6' }, { 157, '#2F6FD0' },
    { 159, '#C2944F' },
}

local function getCarColor(vehicle)
    if GetIsVehiclePrimaryColourCustom(vehicle) then
        return ('#%02X%02X%02X'):format(GetVehicleCustomPrimaryColour(vehicle))
    end

    local index = GetVehicleColours(vehicle)

    for i = 1, #paints do
        if index <= paints[i][1] then return paints[i][2] end
    end

    return ''
end

local hits, lastHealth = 0, 0

---Every value the UI can ask for.
---@type table<string, fun(ped: number, vehicle: number | false): any>
local readers = {
    vehicle = function(_, vehicle)
        return not vehicle and 'none' or GetVehicleClass(vehicle) == 14 and 'boat' or 'car'
    end,
    carColor = function(_, vehicle) return vehicle and getCarColor(vehicle) or '' end,
    fuel = function(_, vehicle) return vehicle and math.floor(GetVehicleFuelLevel(vehicle)) or 100 end,
    radio = function(_, vehicle) return vehicle and GetPlayerRadioStationIndex() ~= 255 end,
    hour = function() return GetClockHours() end,
    indoors = function(ped) return GetInteriorFromEntity(ped) ~= 0 end,
    zone = function(ped)
        local coords = GetEntityCoords(ped)
        return GetNameOfZone(coords.x, coords.y, coords.z)
    end,
    -- A ped is dead at 100, so that is where the bar starts.
    health = function(ped)
        local max = math.max(GetEntityMaxHealth(ped) - 100, 1)
        return math.floor(math.max(0, math.min(100, (GetEntityHealth(ped) - 100) / max * 100)))
    end,
    aiming = function() return IsPlayerFreeAiming(cache.playerId) and true or false end,
    -- Steps of 5, because every change redraws the menus.
    speed = function(_, vehicle) return vehicle and math.floor(GetEntitySpeed(vehicle) * 3.6 / 5) * 5 or 0 end,
    hits = function(ped)
        local health = GetEntityHealth(ped) + GetPedArmour(ped)
        if health < lastHealth then hits += 1 end
        lastHealth = health
        return hits
    end,
}

local isFast = { aiming = true, speed = true, hits = true }

---Which values each effect or rule uses.
local uses = {
    vehicle = { 'vehicle' },
    car = { 'vehicle' },
    boat = { 'vehicle' },
    matchCar = { 'vehicle', 'carColor' },
    lean = { 'vehicle', 'speed' },
    fuel = { 'vehicle', 'fuel' },
    pulse = { 'health' },
    lowhealth = { 'health' },
    daynight = { 'hour' },
    night = { 'hour' },
    area = { 'zone' },
    music = { 'radio' },
    aim = { 'aiming' },
    aiming = { 'aiming' },
    glitch = { 'hits' },
    signal = { 'indoors' },
    indoors = { 'indoors' },
}

local watchId = 0

---@param slow string[]
---@param fast string[]
---@param sway boolean
local function watch(slow, fast, sway)
    watchId += 1

    if #slow == 0 and #fast == 0 and not sway then return end

    local id = watchId
    local wait = sway and 50 or #fast > 0 and 100 or 500
    local sent, nextSlow = {}, 0
    local lastRot, lookX, lookY = GetGameplayCamRot(2), 0.0, 0.0

    local changes

    local function read(names)
        for i = 1, #names do
            local name = names[i]
            local value = readers[name](cache.ped, cache.vehicle)

            if value ~= sent[name] then
                sent[name] = value
                changes[name] = value
            end
        end
    end

    hits, lastHealth = 0, 0

    CreateThread(function()
        while id == watchId do
            changes = {}
            read(fast)

            local now = GetGameTimer()

            if now >= nextSlow then
                nextSlow = now + 500
                read(slow)
            end

            if sway then
                local rot = GetGameplayCamRot(2)
                local turn = (rot.z - lastRot.z + 180) % 360 - 180
                local x = math.max(-1, math.min(1, lookX * 0.7 - turn / 20))
                local y = math.max(-1, math.min(1, lookY * 0.7 - (rot.x - lastRot.x) / 20))

                lastRot = rot
                -- Too small to see, and it would never reach 0 by itself.
                if math.abs(x) < 0.03 then x = 0.0 end
                if math.abs(y) < 0.03 then y = 0.0 end

                if x ~= lookX or y ~= lookY then
                    lookX, lookY = x, y
                    changes.lookX, changes.lookY = x, y
                end
            end

            if next(changes) then SendNUIMessage({ action = 'themeState', data = changes }) end

            Wait(wait)
        end
    end)
end

RegisterNUICallback('themeNeeds', function(data, cb)
    cb(1)

    local slow, fast, seen, sway = {}, {}, {}, false

    for i = 1, #data do
        if data[i] == 'sway' then sway = true end

        for _, name in ipairs(uses[data[i]] or {}) do
            if not seen[name] then
                seen[name] = true
                local list = isFast[name] and fast or slow
                list[#list + 1] = name
            end
        end
    end

    watch(slow, fast, sway)
end)
