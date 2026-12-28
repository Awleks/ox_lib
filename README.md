# ox_lib, redesigned

[![For FiveM](https://img.shields.io/badge/FiveM-ready-F40552?style=for-the-badge&labelColor=0A090E&logo=fivem&logoColor=white)](https://fivem.net)
[![Based on ox_lib 3.43.1](https://img.shields.io/badge/based_on-ox__lib_3.43.1-7C4DFF?style=for-the-badge&labelColor=0A090E&logo=github&logoColor=white)](https://github.com/overextended/ox_lib)
[![Works with ESX, QBCore and Qbox](https://img.shields.io/badge/works_with-ESX_%7C_QBCore_%7C_Qbox-1F9D6B?style=for-the-badge&labelColor=0A090E)](#for-server-owners)
[![9 styles](https://img.shields.io/badge/styles-9-B47CFF?style=for-the-badge&labelColor=0A090E)](#nine-styles)
[![64 looks](https://img.shields.io/badge/looks-64-B47CFF?style=for-the-badge&labelColor=0A090E)](#64-looks)
[![Matches ox_target](https://img.shields.io/badge/matches-ox__target-1F9D6B?style=for-the-badge&labelColor=0A090E)](#ox_target-in-the-same-theme)
[![Licence LGPL-3.0](https://img.shields.io/badge/licence-LGPL--3.0-D98E04?style=for-the-badge&labelColor=0A090E)](LICENSE)

A new look for every ox_lib menu, with a theme window where players make it their own. Your scripts keep working as they are: the same `lib.` functions, no code to change.

![Two of the nine styles side by side](docs/images/hero.jpg)

> Unofficial redesign, based on [ox_lib](https://github.com/overextended/ox_lib) 3.43.1 by Overextended. Not made or supported by them.

## Nine styles

![All nine styles](docs/images/styles.jpg)

Hex, Slant, Bracket, Float, Cut, Orbit, Rail, Outline and Glass. Pick one, then change any part of it.

## 64 looks

| 12 notifications | 16 text prompts |
|---|---|
| ![Notifications](docs/images/looks-notifications.jpg) | ![Text prompts](docs/images/looks-prompts.jpg) |
| **16 progress bars** | **10 skill checks** |
| ![Progress bars](docs/images/looks-progress.jpg) | ![Skill checks](docs/images/looks-skill.jpg) |
| **8 radial menus** | **2 alerts** |
| ![Radial menus](docs/images/looks-radial.jpg) | ![Alerts](docs/images/looks-alerts.jpg) |

## The theme window

Type `/theme` in the game. Every player can use it, and their theme is saved for them.

**Mix and match.** Take each part from a different style, or press "Surprise me".

![Mix and match](docs/images/mix-and-match.jpg)

**Shape.** Skew it, turn it, bend the rows, and cut, round or notch each corner.

![Shape](docs/images/shape.jpg)

**Layout.** Drag every part to where you want it, with its own layout on foot, in a car and in a boat.

![Layout](docs/images/layout.jpg)

**Live effects.** The menus can match your car's paint, lean with speed, get warmer at night, pulse when you are hurt, and more. There are 12.

![Live effects](docs/images/live-effects.jpg)

**Theme codes.** Copy your whole theme as one short code and use it on any server that has this version.

![Theme codes](docs/images/share.jpg)

There are also settings for colours, 13 fonts, text size, movement and sound, plus help for colour blind players and a "less movement" switch.

## ox_target in the same theme

![ox_lib and ox_target in the same theme](docs/images/ox-target.jpg)

Add the [redesigned ox_target](https://github.com/Awleks/ox_target) and the eye follows your theme: the same colours, font, corners and skew. `/theme` then gets one more page, called "Target", with 16 lists, 12 eyes and 6 mouse pointers:

![The Target page](docs/images/target-page.jpg)

Without it, the page stays hidden and nothing else changes.

## For server owners

![Server theme](docs/images/server-theme.jpg)

Admins get one more page in `/theme`, called "Server theme". There you can:

- set the main theme that every player sees until they pick their own
- choose which styles players may use
- lock parts, such as the colours, the layout or the skill check
- give a job or gang its own theme (ESX, QBCore and Qbox)

Press "Publish to everyone" and players who are online see it at once.

Admins who may use every command can open this page already. To give it to another group, add this to `server.cfg`:

```cfg
add_ace group.moderator command.servertheme allow
```

## Install

1. Install [cfxlua-require](https://github.com/overextended/cfxlua-require). ox_lib needs it, and OneSync must be on.
2. Make a backup of your current `ox_lib` folder, then replace it with this one. The folder must be called `ox_lib`.
3. Make sure `ox_lib` starts before the scripts that use it:

   ```cfg
   ensure ox_lib
   ```

4. Restart the server.

The live effects are for FiveM only. They do nothing on RedM.

## Extras for developers

Everything in the [ox_lib documentation](https://overextended.dev/ox_lib) still applies. These options are new, and you can leave them out:

| Function | Option | What it does |
|---|---|---|
| `lib.showTextUI` | `progress` | How far a key is held, from 0 to 100 |
| `lib.showTextUI` | `coords` | What the text is about, for looks that point at it. Found by itself for `lib.points` and small `lib.zones` |
| `lib.alertDialog` | `icon` | The icon at the top of the alert |

```lua
lib.showTextUI('Hold to search', { progress = 40 })
```

## Change the menus yourself

The source of the menus is in `web/src`. You need [Bun](https://bun.sh). In the `web` folder:

```sh
bun install
bun run start
```

That opens every menu in your browser at http://localhost:3000, without the game. To put your changes in the resource:

```sh
bun run build --outDir ../dist/web --emptyOutDir
```

## What was changed

- The whole UI: source in `web/src`, finished files in `dist/web`
- Theme saving, server themes and live effects: `resource/interface/client/theme.lua` and `resource/interface/server/theme.lua`
- The options above: `alert.lua`, `progress.lua` and `textui.lua` in `resource/interface/client`, and `imports/showTextUI`
- `fxmanifest.lua`, so the game loads the new fonts

## Credits and licence

ox_lib is made by [Linden](https://github.com/thelindat), [Luke](https://github.com/LukeWasTakenn) and [contributors](https://github.com/overextended/ox_lib/graphs/contributors). The original is at [overextended/ox_lib](https://github.com/overextended/ox_lib).

Licensed under LGPL-3.0 or later, the same as the original. See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).
