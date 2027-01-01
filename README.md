# ha-wall-panel

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-wall-panel/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-wall-panel/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-wall-panel/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-wall-panel/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-wall-panel/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-wall-panel/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-wall-panel)](https://github.com/juju35/ha-wall-panel/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-wall-panel/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/images/icon.svg" alt="Wall Panel" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-wall-panel">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

A whole Home Assistant dashboard for **small wall panels** — Sonoff NSPanel Pro, Shelly Wall Display X1i / X2i and the like. Every room gets its own screen, its devices **detected automatically**, with the illustrated headers of the ha-* cards, big tiles you can hit with a finger and text you can read from across the room. Everything the detection decides can be changed, from the panel itself or in YAML.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-wall-panel&category=plugin)

| Home | Living room | Entrance | Bathroom |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-home.png" alt="Home screen" width="220"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-living.png" alt="Living room" width="220"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-entrance.png" alt="Entrance" width="220"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-bathroom.png" alt="Bathroom" width="220"> |

## Features

- **One screen per room**, built from your Home Assistant areas: lights, covers, climate, fans, media players, locks, alarm panels, plugs and switches, appliances, water heaters, humidifiers, vacuums and mowers, EV chargers, pumps, printers and 3D printers, mailboxes, cameras, door / window / motion / leak sensors, smoke / gas / CO detectors and scenes.
- **What each device is**, as the ha-* card made for it tells: the fixture of a light (pendant, chandelier, floor lamp, garland…), the appliance behind a plug (coffee machine, kettle, washing machine, PC…), the kind of an appliance (dishwasher, oven, fridge…), a purifier, an air conditioner — each with its own icon.
- **A home screen**: the cutaway house of ha-room-card lit room by room, what needs a look as one row of chips (an open door, an unlocked lock, stale air, a humid bathroom, a water leak, a smoke, gas or CO alarm — a tap opens the room) and every room on one line (icon, name, state), sized so that they all fit on the screen.
- **Illustrated headers** (90 px, as on every ha-* card): the room's wall colour, furniture and floor, and a scene that follows the room's state — the lamps that are on, the door left open, the humidity, the electrical panel.
- **A hero tile**: what matters most in the room right now, in large — a leak, the CO₂, an unlocked door, the humidity, what is playing, the heating, else the temperature — with its ring and a one-tap action (Lock, Play / pause). A device is **drawn and animated as on its own ha-* card**: the radiator warming up, the lock, the robot vacuum at work, the purifier, the cover of what is playing…
- **Illustrated controls**: the popup of a device opens on the 90 px illustrated band of the ha-* cards — the room's wall and floor, and the device as its card draws it (lamps of ha-light-card, locks of ha-smartlock-card, robots of ha-vacuum-card and ha-mower-card, heaters of ha-heating-card, fans, purifiers, air conditioners and humidifiers of ha-climate-air-card, appliances of ha-smart-appliance-card and ha-power-device-card, water heaters, detectors, doors and windows, chargers, pumps, printers, mailboxes).
- **Made for small screens**: 480 × 480, 720 × 360, 375 × 667… the layout (square, landscape, portrait) follows the screen, tiles grow to fill it and scroll when a room has many devices. A large landscape (1,000 px wide and more, the X2i at 1× density) gets four columns, 128 px rows, bigger icons and text, and a wider room rail.
- **Night screensaver**: after the idle delay, with Home Assistant's dark theme on, a dim clock, the temperature and only what needs a look, on near-black; a tap wakes the panel (and does nothing else). The light theme keeps the normal screen.
- **Easy to use and to read**: tiles of 64 px and more, 16 px names, 4.5:1 contrast, real buttons with spoken labels, no slider (the Shelly launcher uses the horizontal swipe), animations off with *reduce motion*, a `text_size: large` option.
- **Tap** toggles a light or a plug and opens the controls of the rest; **press and hold** opens the controls of anything, with **Customize**: size (normal, large, hero), room, pin, show / hide, group — saved to the dashboard.
- **Room settings and a setup screen, on the panel**: press and hold a room in the bar for its picture, its hero, its place in the bar, to leave it out or show its hidden tiles again; press and hold the home banner for every room as detected, its order, and the areas left out.
- **The room type** (its picture) is guessed from the area's name, else from what is in it: a washing machine makes a laundry, an oven a kitchen, a wallbox a garage.
- **Kiosk**: Home Assistant's toolbar and sidebar are hidden on the panel (not in edit mode).
- **Always-on friendly**: the screen moves by 2 px every 5 minutes against burn-in (`pixel_shift`), the header scenes can stand still (`animations: false`), and only the updates of the entities on screen redraw anything — patched in place, so a tap is never lost to a refresh.
- **Back to the start screen** after a while without a touch; each panel can open on its own room (`?room=kitchen`).
- **Visual editor** in sections (screen, rooms, always-on panel, look), with the rooms detection finds and the per-room settings already set; those stay in YAML (or on the panel).
- **Light and dark**, the night pictures following the theme; 22 languages.

## Supported screens

| Screen | Panel | Layout | Navigation |
|---|---|---|---|
| Sonoff NSPanel Pro 86 | 3.95″, 480 × 480 | square | bar at the bottom |
| Shelly Wall Display X1i | 4″, 720 × 720 | square | bar at the bottom |
| Shelly Wall Display X2i | 6.95″, 1440 × 720, landscape | landscape | rail on the left |
| Shelly Wall Display X2i | portrait | portrait | bar at the bottom |
| Sonoff NSPanel Pro 120 | 4.7″, 750 × 1334 | portrait | bar at the bottom |
| Any other screen or browser | — | from its shape | as above |

The layout is chosen from the card's own size: wider than 1.3 × its height is landscape, taller than 1.25 × its width is portrait, square otherwise. `device:` forces it.

These panels have small CPUs: the card is a single element, switches rooms in place without reloading anything, and writes only the parts of the screen that changed. Keep the panel's WebView up to date (Shelly: **Settings → Home Assistant**, NSPanel Pro: Android System WebView).

## Prerequisites

- Home Assistant 2024.8 or later
- Your devices assigned to **areas** (the entity's area, or its device's)

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-wall-panel&category=plugin)

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-wall-panel` — Category: **Dashboard** (Lovelace)
3. Open **Wall Panel** and click **Install**
4. Clear your browser cache and refresh

### Manual

1. Download `ha-wall-panel.js`, `ha-wall-panel.pictures.js` and the `ha-wall-panel.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-wall-panel/releases/latest)
2. Copy them all to `/config/www/community/ha-wall-panel/`
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/community/ha-wall-panel/ha-wall-panel.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### A dashboard for the panel (recommended)

Create a dashboard (**Settings → Dashboards → Add dashboard → New dashboard from scratch**), open its raw configuration editor and replace everything with:

```yaml
strategy:
  type: custom:wall-panel
```

That's all: the dashboard holds one full-screen view with every room. Open it on the panel (Shelly: **Settings → Home Assistant → dashboard**, NSPanel Pro: the Home Assistant app or a kiosk browser). Every option below goes under `strategy:`.

### The card in a view of your own

```yaml
type: panel
cards:
  - type: custom:wall-panel-card
```

or, in a view: `strategy: { type: custom:wall-panel }`.

### Options

The visual editor covers every option below except `areas`, `exclude_areas`, `room_order`, `rooms` and the per-layout form of `navigation`, which are YAML only (the editor keeps them as they are).

| Option | Default | Description |
|---|---|---|
| `start_room` | `home` | The screen shown first, and after `idle_return`: `home` or an area ID. The page address wins: `…/panel?room=kitchen` (area ID or name) opens a panel on its room |
| `navigation` | `auto` | Where the room bar goes: `auto` (bottom on a square or portrait screen, left in landscape), `bottom`, `left`, `hidden` (tap the header to go home). Or per layout: `{square: bottom, portrait: bottom, landscape: left}` |
| `device` | `auto` | Forces the layout: `nspanel-86`, `x1i` (square), `x2i` (landscape), `x2i-portrait`, `nspanel-120` (portrait), or `square` / `landscape` / `portrait` |
| `idle_return` | `120` | Seconds without a touch before going back to `start_room` (and closing a popup); `0` never |
| `kiosk` | `true` | Hide Home Assistant's toolbar and sidebar while the panel is shown (never in edit mode; `?kiosk=0` in the address turns it off) |
| `hero` | `auto` | The hero tile of every room: `auto`, or `false` for none (per room: `rooms.<area>.hero`) |
| `text_size` | `normal` | `large`: bigger names and states, taller tiles |
| `animations` | `true` | `false`: nothing moves, neither the scenes nor the pictures, the tiles and the switches (less work for the panel's CPU; they also stop when the system asks for reduced motion) |
| `screensaver` | `night` | After `idle_return`: `night` shows the screensaver while Home Assistant's dark theme is on, `always` whatever the theme, `false` never |
| `show_empty_areas` | `false` | `true`: also list the areas with nothing to show (no tile, no reading). Areas listed in `areas`, and rooms given entities with `include`, always show |
| `pixel_shift` | `true` | Burn-in protection: the whole screen moves by 2 px every 5 minutes, around a small square; `false` keeps it still |
| `areas` | all | YAML only. The rooms shown, in this order (area IDs); default: every area holding something to show, by floor then name |
| `exclude_areas` | — | YAML only. Areas left out |
| `room_order` | — | YAML only. These rooms first, in this order; every other room after them (an area added later still shows). What reordering from the panel writes |
| `title` | location name | The home screen's title |
| `illustration_theme` | theme | `day` or `night` forces the pictures; by default the night pictures follow Home Assistant's dark theme |
| `language` | Home Assistant's | Forces a language |
| `height` | screen | CSS height of the card (by default the screen, minus the toolbar when it shows) |
| `rooms` | — | Per-room settings, below (YAML only) |

### Room by room — `rooms` (YAML only)

The key is the area ID. The ambient sensor overrides are YAML only. **Customize** writes the other room options from the panel.

```yaml
strategy:
  type: custom:wall-panel
  rooms:
    living_room:
      name: Lounge                  # instead of the area name
      icon: mdi:sofa                # instead of the area icon
      room_type: living             # picture: living, bedroom, kids, kitchen, dining, bathroom, toilets, hallway, entry, office, laundry, garage, none
      hero: climate.living_room     # auto (default), false, or an entity
      temperature: sensor.lounge_thermometer    # only this sensor for room temperature
      humidity: [sensor.lounge_humidity, sensor.desk_humidity]  # average these two
      pin: [light.ceiling]          # first, in this order
      hide: [switch.tv_plug]        # left out
      include: [sensor.washer_operation_state]   # added (from another room, without a room, or not detected)
      large: [cover.shutters]       # two columns wide
      order: [light, cover, climate]             # kinds (or entity IDs) first, in this order
      group:
        light.ceiling: [light.wall] # one tile: a tap toggles both
    attic:
      show: true                    # shown even with nothing to show (else areas with nothing are left out)
```

Tile kinds for `order`: `light`, `cover`, `climate`, `fan`, `media_player`, `lock`, `alarm_control_panel`, `appliance`, `plug`, `switch`, `water_heater`, `humidifier`, `vacuum`, `lawn_mower`, `ev_charger`, `pump`, `printer`, `mailbox`, `camera`, `contact`, `motion`, `leak`, `safety` (smoke, gas, CO), `scene`, `other`.

### Customizing from the panel

Press and hold a tile (or right-click it), then **Customize**:

| Setting | What it writes |
|---|---|
| Size: Normal / Large / Hero | `large` / `hero` |
| Room | `hide` here (when detected here), `include` in the other room |
| Pin to the top | `pin` |
| Show on this screen | `hide` |
| Group with | `group` |
| Reset | removes the entity from every list: back to what detection gives |

Press and hold a **room in the bar** (or its banner) for its **room settings**:

| Setting | What it writes |
|---|---|
| Picture: Auto (the type guessed) or a room type | `rooms.<area>.room_type` |
| Hero: Auto, None or one of its devices | `rooms.<area>.hero` |
| Order: earlier / later in the bar | `room_order` (`areas` when the configuration lists them) |
| Show this room | `exclude_areas` (an area with nothing to show, shown again: `rooms.<area>.show`) |
| Hidden tiles: tap one to show it again | `rooms.<area>.hide` |
| Reset | removes the room from `rooms` |

Press and hold the **home banner** (or Home in the bar) for the **setup screen**: every room as detected (its picture, its tiles, its hidden ones), to reorder or open; the areas left out — by you, or with nothing to show — to show again.

An administrator's changes are saved to the dashboard at once (the strategy's options, or the first `custom:wall-panel-card` found). Otherwise — a non-admin user on the panel, a YAML-mode dashboard — the popup shows the lines to paste (`rooms:`, and `room_order:` / `areas:` / `exclude_areas:` when they changed).

## How it works

**Detection.** Every area holding something to show is a room (`show_empty_areas: true` lists the others too); an entity belongs to its own area, else to its device's. Left out: config and diagnostic entities, hidden entities, the mobile app's, and a plain switch of a richer device (the LED or child lock of a purifier, say). A switch with the `outlet` class, or named as a plug, is a plug, and shows the power of a power sensor on the same device. A `sensor` / `select` for an operation state or a program (Home Connect, Miele, LG ThinQ…) is an appliance — one tile per device, its operation state first; a programme's progress, remaining or finish time is not. A `binary_sensor` of class `smoke`, `gas` or `carbon_monoxide` is a detector (`safety`). An EV charger's status sensor (its integration — Easee, Wallbox, Zaptec, go-e, OCPP… — or its name) is one `ev_charger` tile per charger, its switches left out; a switch named as a pump is a `pump`; a printer's status sensor (IPP, Brother, HP, OctoPrint, Moonraker, Bambu Lab, PrusaLink…) is a `printer`; a binary sensor named as a mailbox is a `mailbox`, and mail in it shows on the home screen.

**What it is.** The names, models and makers of a device tell what it is, with the tables of the ha-* cards: a light's fixture (ha-light-card), the appliance on a plug (ha-power-device-card), an appliance's kind (ha-smart-appliance-card), a purifier, an air conditioner (ha-climate-air-card). The tile takes its icon; the hero and the popup its picture.

**The room type.** From the area's name (or icon), else from what is in it: the type with the most hints among its devices' names (a washing machine, an oven, a shower, a TV, a desk, a bed, a wallbox…). `room_type` (or the room settings) sets it.

**Readings.** Temperature, humidity, CO₂ and PM2.5 sensors of the room are averaged (unavailable ones ignored) and feed the header and the hero, never a tile. An appliance's own sensors — oven cavity, fridge, water heater, a device that also has a thermostat or a setpoint — are not taken for the room's air (the same rule as ha-room-card).

Printer sensors (including Bambu Lab) and entities in the room’s `hide` list are excluded from automatic readings. Set `rooms.<area_id>.temperature` or `rooms.<area_id>.humidity` to a sensor ID or a list of IDs to replace that average, even with sensors from another area. Use the same units for all selected sensors. Each setting is independent. Hidden or unavailable readings are skipped. If none remain, the room reading stays empty until a selected sensor reports again. A thermostat tile still shows the thermostat’s own reading.

**Needs a look.** A smoke, gas or CO alarm, a water leak, CO₂ from 1,000 ppm (red from 1,400), an unlocked lock, an open door or window, humidity from 65 % (70 % in a bathroom, toilets or laundry).

**The hero (auto).** The first that applies: a smoke, gas or CO alarm, a leak, CO₂ from 1,000 ppm, a lock that is not locked, high humidity, a player playing, a thermostat, else the room temperature. A room with none of these has no hero.

**The header picture.** An entrance or hallway with door or motion sensors shows the door, window and motion detector; a bathroom, office, bedroom or toilets with readings (or any room with stale air or high humidity) shows the wall sensor and the window; a room with lights shows its lamps lit in their colours; else its plugs on the electrical panel.

**The pictures.** They are drawn by `ha-wall-panel.pictures.js`, next to the card, loaded the first time a hero or a popup needs one (a panel that shows neither never downloads them). Each is a picture of its own: its animations run while the device works and stop with `animations: false` or *reduce motion*.

**Tap.** Lights, plugs, switches, pumps and fans toggle (a group together); scenes run; anything else opens its controls: brightness steps, cover position and the cover picture of ha-cover-card, thermostat target and modes, fan speed, media transport and volume, lock, alarm (arm / disarm; a code-protected panel opens Home Assistant's dialog), vacuum and mower, water heater and humidifier. **More info** opens Home Assistant's own dialog.

## Screenshots

### Square — NSPanel Pro 86, Shelly X1i

| Screen | Light | Dark |
|---|---|---|
| Home | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-home.png" alt="Home" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-home-dark.png" alt="Home, dark" width="200"> |
| Living room | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-living.png" alt="Living room" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-living-dark.png" alt="Living room, dark" width="200"> |
| Kitchen | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-kitchen.png" alt="Kitchen" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-kitchen-dark.png" alt="Kitchen, dark" width="200"> |
| Bedroom | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-bedroom.png" alt="Bedroom" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-bedroom-dark.png" alt="Bedroom, dark" width="200"> |
| Kids room | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-kids.png" alt="Kids room" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-kids-dark.png" alt="Kids room, dark" width="200"> |
| Bathroom | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-bathroom.png" alt="Bathroom" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-bathroom-dark.png" alt="Bathroom, dark" width="200"> |
| Entrance | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-entrance.png" alt="Entrance" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-entrance-dark.png" alt="Entrance, dark" width="200"> |
| Office | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-office.png" alt="Office" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-office-dark.png" alt="Office, dark" width="200"> |

### Landscape — Shelly X2i

| Screen | Light | Dark |
|---|---|---|
| Living room | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/landscape-living.png" alt="Living room" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/landscape-living-dark.png" alt="Living room, dark" width="320"> |
| Home | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/landscape-home.png" alt="Home" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/landscape-home-dark.png" alt="Home, dark" width="320"> |
| Living room, large landscape (1440 × 720) | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/wide-living.png" alt="Living room, large landscape (1440 × 720)" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/wide-living-dark.png" alt="Living room, large landscape (1440 × 720), dark" width="320"> |
| Home, large landscape (1440 × 720) | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/wide-home.png" alt="Home, large landscape (1440 × 720)" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/wide-home-dark.png" alt="Home, large landscape (1440 × 720), dark" width="320"> |

### Night screensaver

| Screensaver | Same, light shot (`screensaver: always`) |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/saver-dark.png" alt="Night screensaver" width="220"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/saver.png" alt="Screensaver, always" width="220"> |

### Portrait and popups

| Screen | Light | Dark |
|---|---|---|
| Portrait (NSPanel Pro 120) | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/portrait-living.png" alt="Portrait (NSPanel Pro 120)" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/portrait-living-dark.png" alt="Portrait (NSPanel Pro 120), dark" width="200"> |
| Portrait (Shelly X2i) | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/portrait-x2i-living.png" alt="Portrait (Shelly X2i)" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/portrait-x2i-living-dark.png" alt="Portrait (Shelly X2i), dark" width="200"> |
| Cover controls | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/detail-cover.png" alt="Cover controls" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/detail-cover-dark.png" alt="Cover controls, dark" width="200"> |
| Thermostat | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/detail-climate.png" alt="Thermostat" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/detail-climate-dark.png" alt="Thermostat, dark" width="200"> |
| Customize a tile | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/customize.png" alt="Customize a tile" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/customize-dark.png" alt="Customize a tile, dark" width="200"> |

### Illustrated controls, room settings and setup

| Screen | Light | Dark |
|---|---|---|
| A light: its fixture, lit in its colour (ha-light-card) | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/detail-light.png" alt="Light controls" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/detail-light-dark.png" alt="Light controls, dark" width="200"> |
| A lock (ha-smartlock-card) | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/detail-lock.png" alt="Lock controls" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/detail-lock-dark.png" alt="Lock controls, dark" width="200"> |
| An appliance at work (ha-smart-appliance-card) | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/detail-dishwasher.png" alt="Dishwasher" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/detail-dishwasher-dark.png" alt="Dishwasher, dark" width="200"> |
| An EV charger charging (ha-ev-charger-card) | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/detail-charger.png" alt="EV charger" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/detail-charger-dark.png" alt="EV charger, dark" width="200"> |
| A garage: charger, pump, garage door | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-garage.png" alt="Garage" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/square-garage-dark.png" alt="Garage, dark" width="200"> |
| Room settings (press and hold a room) | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/room-settings.png" alt="Room settings" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/room-settings-dark.png" alt="Room settings, dark" width="200"> |
| Setup screen (press and hold the home banner) | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/setup.png" alt="Setup screen" width="200"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/setup-dark.png" alt="Setup screen, dark" width="200"> |

### Animations

The header pictures move with the room's state (they stop when the system asks for reduced motion).

| Scene | Light | Dark |
|---|---|---|
| Home: rooms lit and flagged | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/banner-home.gif" alt="Home header" width="360"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/banner-home-dark.gif" alt="Home header, dark" width="360"> |
| Lights: the lamps that are on glow in their colour | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/banner-lights.gif" alt="Lights header" width="360"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/banner-lights-dark.gif" alt="Lights header, dark" width="360"> |
| Sensors: a door left open, motion detected | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/banner-sensors.gif" alt="Sensors header" width="360"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/banner-sensors-dark.gif" alt="Sensors header, dark" width="360"> |
| Humidity above the threshold | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/banner-humid.gif" alt="Humid header" width="360"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/banner-humid-dark.gif" alt="Humid header, dark" width="360"> |
| Stale air (CO₂) | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/banner-air.gif" alt="Stale air header" width="360"> | <img src="https://raw.githubusercontent.com/juju35/ha-wall-panel/main/screenshots/banner-air-dark.gif" alt="Stale air header, dark" width="360"> |

## Development

```sh
npm install
npm run build        # dist/ha-wall-panel.js, ha-wall-panel.pictures.js + translation files
npm test             # unit tests (detection, customizing, translations)
npm run screenshots  # README captures and GIFs, then the in-place update checks (Playwright + ffmpeg; CHROMIUM_PATH=… for a local Chrome)
```

The room pictures come from [ha-room-card](https://github.com/juju35/ha-room-card) and the cover pictures from [ha-cover-card](https://github.com/juju35/ha-cover-card), copied into `src/scene.js` and `src/cover-scene.js`. The device pictures are copies of the illustrations of [ha-light-card](https://github.com/juju35/ha-light-card), [ha-smartlock-card](https://github.com/juju35/ha-smartlock-card), [ha-vacuum-card](https://github.com/juju35/ha-vacuum-card), [ha-mower-card](https://github.com/juju35/ha-mower-card), [ha-heating-card](https://github.com/juju35/ha-heating-card), [ha-climate-air-card](https://github.com/juju35/ha-climate-air-card), [ha-smart-appliance-card](https://github.com/juju35/ha-smart-appliance-card), [ha-power-device-card](https://github.com/juju35/ha-power-device-card), [ha-water-heater-card](https://github.com/juju35/ha-water-heater-card), [ha-safety-card](https://github.com/juju35/ha-safety-card), [ha-opening-card](https://github.com/juju35/ha-opening-card), [ha-ev-charger-card](https://github.com/juju35/ha-ev-charger-card), [ha-water-pump-card](https://github.com/juju35/ha-water-pump-card), [ha-mailbox-card](https://github.com/juju35/ha-mailbox-card), [ha-printer-scanner-card](https://github.com/juju35/ha-printer-scanner-card) and [ha-3d-printer-card](https://github.com/juju35/ha-3d-printer-card), in `src/pictures/` (each in its own scope); their kind tables in `src/kinds/`.

## Translations

English, Français, Deutsch, Español, Italiano, Nederlands, Português, Polski, Српски (`sr`), Srpski (`sr-Latn`), Română, Dansk, Svenska, Български, Русский, Українська, Magyar, Slovenčina, Čeština, Slovenščina, Latviešu, Ελληνικά. Device states use Home Assistant's own wording.

A regional variant uses its base language (`fr-CA` → `fr`); a language without translations falls back to English. Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-wall-panel/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
