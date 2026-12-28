--[[
    https://github.com/overextended/ox_lib

    This file is licensed under LGPL-3.0 or higher <https://www.gnu.org/licenses/lgpl-3.0.en.html>

    Copyright © 2025 Linden <https://github.com/thelindat>
]]

local maxLength = 128 * 1024

GlobalState['ox_lib:theme'] = GetResourceKvpString('theme')

-- Admins who may use every command can do this too. For someone else: add_ace group.name command.servertheme allow
lib.callback.register('ox_lib:saveTheme', function(source, data)
    if not IsPlayerAceAllowed(source, 'command.servertheme') then return false end
    if type(data) ~= 'string' or #data > maxLength then return false end

    local ok, theme = pcall(json.decode, data)

    if not ok or type(theme) ~= 'table' or type(theme.theme) ~= 'table' then return false end

    SetResourceKvp('theme', data)
    GlobalState['ox_lib:theme'] = data
    lib.print.info(('%s (%s) changed the server theme'):format(GetPlayerName(source), source))

    return true
end)
