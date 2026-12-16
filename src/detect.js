// ── Automatic detection, room by room ────────────────────────────────────────
// Every Home Assistant area is a room. An entity belongs to the area set on it, else to its device's area. What makes
// a tile: lights, covers, climate, fans, media players, locks, alarm panels, plugs and switches, water heaters,
// humidifiers, vacuums and mowers, cameras, door / window / motion / leak sensors, scenes, EV chargers, pumps, printers
// and mailboxes. Left out: config and
// diagnostic entities, hidden ones, the mobile app's, and a switch that is only a setting of a richer device (the LED
// or child lock of a purifier). Ambient readings (temperature, humidity, CO₂, PM2.5) feed the header and the hero,
// never a tile; an appliance's own sensors (oven cavity, fridge, water heater…) are not taken for the room's air
// (the rule of ha-room-card, issue #89).
// Everything is then adjusted by the card's `rooms` options: hide, pin, include, large, hero, group, order.

const WP_KIND_ORDER = [
  "light",
  "cover",
  "climate",
  "fan",
  "media_player",
  "lock",
  "alarm_control_panel",
  "appliance",
  "plug",
  "switch",
  "water_heater",
  "humidifier",
  "vacuum",
  "lawn_mower",
  "ev_charger",
  "pump",
  "printer",
  "mailbox",
  "camera",
  "contact",
  "motion",
  "leak",
  "safety",
  "scene",
  "other",
];
// A device holding one of these is "rich": its plain switches are its settings, not tiles.
const WP_PRIMARY = new Set(["light", "fan", "climate", "humidifier", "media_player", "vacuum", "lawn_mower", "cover", "lock", "water_heater"]);
const WP_PLUG_RE = /\b(prise|plug|socket|outlet|steckdose|enchufe|presa|stopcontact|gniazd)/i;
const WP_CONTACT_DC = new Set(["door", "window", "garage_door", "opening"]);
const WP_MOTION_DC = new Set(["motion", "occupancy", "presence"]);
// Smoke, gas and carbon monoxide detectors: a tile, and an alert when they trip.
const WP_SAFETY_DC = { smoke: "smoke", gas: "gas", carbon_monoxide: "co_alarm" };
const WP_ENV_DC = { temperature: "temperature", humidity: "humidity", carbon_dioxide: "co2", pm25: "pm25" };
const WP_APPLIANCE_STATE = /\b(program|programme|operation|op state)\b/;
// A mailbox sensor says so in its name (whatever its device class: an opening, a vibration…).
const WP_MAILBOX_RE =
  /mail.?box|letter.?box|\bmail\b|courrier|bo[iî]te.?aux.?lettres|briefkasten|buz[oó]n|cassetta.?postale|brievenbus|postkasse|brevl[aå]da|skrzynk|caixa.?de.?correio|cutia.?po[sș]tal|po[sš]tovn|po[sš]tni.?nabiralnik|pastkast|γραμματοκιβ|почтов|поштов|пощенск/i;
// Printers: their integrations (2D and 3D) and the status sensor a printer tile shows.
const WP_PRINTER_PLATFORMS = new Set(["ipp", "brother", "hp", "hp_printer", "epson_workforce", "syncthru", "cups", "octoprint", "moonraker", "bambu_lab", "prusalink", "creality", "elegoo", "anycubic_cloud", "flashforge"]);
const WP_PRINTER_STATE = /(status|state|printer|print_status|current_print_state)$/;

// Appliance sensors (copied from ha-room-card, room-environment-card.js — the repos stay independent).
const WP_APPLIANCE_WORDS =
  /\b(oven|four|cavity|cavite|meat probe|food probe|sonde a viande|sonde à viande|fridge|refrigerator|refrigerateur|réfrigérateur|frigo|freezer|congelateur|congélateur|dishwasher|lave vaisselle|washer|washing|lave linge|dryer|seche linge|sèche linge|boiler|water heater|chauffe eau|ballon|cumulus|tank|aquarium|pool|piscine|spa|wine|cave a vin|cave à vin|cellar|kettle|bouilloire|flow|return|depart|départ|retour)\b/;
const WP_APPLIANCE_DOMAINS = new Set(["climate", "water_heater", "humidifier", "number"]);
const WP_SENSOR_SETTING =
  /\b(source|external|externe|exterieure|extérieure|remote|distant|distante|display|affichage|calibration|calibrage|etalonnage|étalonnage|offset|decalage|décalage|correction|comfort|confort|min|max|minimum|maximum|lower|upper|low|high|threshold|seuil|alarm|alarme|alert|alerte|limit|limite|report|reporting|interval|intervalle|sensitivity|sensibilite|sensibilité|hysteresis|hystérésis|precision|précision|delta|change|led|brightness|luminosite|luminosité)\b/;

const wpAreaOf = (hass, id) => {
  const e = hass.entities?.[id];
  if (!e) return null;
  // A child device (Home Assistant 2026.12) without an area of its own: its parent's
  const dev = hass.devices?.[e.device_id];
  return e.area_id || dev?.area_id || hass.devices?.[dev?.parent_device_id]?.area_id || null;
};
const wpName = (hass, id) => hass.states?.[id]?.attributes?.friendly_name || hass.entities?.[id]?.name || id;

// The entity's name without its room ("Salon Plafonnier" → "Plafonnier"), first letter upper case.
const wpCleanName = (name, room) => {
  let n = String(name || "").trim();
  if (room) {
    const r = room.trim().toLowerCase();
    if (n.toLowerCase().startsWith(`${r} `)) n = n.slice(r.length).trim();
    else if (n.toLowerCase().endsWith(` ${r}`)) n = n.slice(0, -r.length).trim();
  }
  n = n.replace(/^[-–·:]\s*/, "");
  return n ? n[0].toUpperCase() + n.slice(1) : String(name || "");
};

// The device of an entity: its words (name, model, maker) and integration, for the kinds found by name.
const wpDevOf = (hass, id) => hass.devices?.[hass.entities?.[id]?.device_id] || null;
// Built once per entity and registry: detection reads it for every tile on every redraw (the home screen: the whole house).
let wpTextCache = { entities: null, devices: null, map: null };
const wpDevText = (hass, id) => {
  const c = wpTextCache;
  if (c.entities !== hass.entities || c.devices !== hass.devices) wpTextCache = { entities: hass.entities, devices: hass.devices, map: new Map() };
  const map = wpTextCache.map;
  let text = map.get(id);
  if (text === undefined) {
    const dev = wpDevOf(hass, id);
    text = `${wpNorm(id)} ${hass.states?.[id]?.attributes?.friendly_name || ""} ${dev?.name_by_user || ""} ${dev?.name || ""} ${dev?.model || ""} ${dev?.manufacturer || ""}`;
    map.set(id, text);
  }
  return text;
};
// An EV charger, as ha-ev-charger-card finds one: a device of a known charger integration, or named like a charger (and
// not a phone, a laptop… charger) with a current limit (a number in A) or a power sensor.
let wpEvCache = { entities: null, devices: null, map: null };
const wpIsEvDevice = (hass, id) => {
  const devId = hass.entities?.[id]?.device_id;
  if (WP_KINDS.EV_PLATFORMS.includes(hass.entities?.[id]?.platform)) return true;
  if (!devId) return false;
  const c = wpEvCache;
  if (c.entities !== hass.entities || c.devices !== hass.devices) wpEvCache = { entities: hass.entities, devices: hass.devices, map: new Map() };
  const map = wpEvCache.map;
  if (map.has(devId)) return map.get(devId);
  const ids = wpDeviceEntities(hass)[devId] || [];
  const label = `${hass.devices?.[devId]?.name || ""} ${ids.join(" ")}`;
  const named = WP_KINDS.EV_NAME.test(label) && !WP_KINDS.EV_NOT_EV.test(label);
  const fits =
    ids.some((x) => x.startsWith("number.") && hass.states?.[x]?.attributes?.unit_of_measurement === "A") ||
    ids.some((x) => x.startsWith("sensor.") && hass.states?.[x]?.attributes?.device_class === "power");
  const ev = named && fits;
  map.set(devId, ev);
  return ev;
};
// A heat pump is no pump.
const WP_HEAT_PUMP_RE = /heat.?pump|pompe.?[aà].?chaleur|w[aä]rmepumpe|bomba.?de.?calor|pompa.?di.?calore|warmtepomp|pompa.?ciep[lł]a|tepeln[eé].?[cč]erpadlo|h[oő]szivatty|v[aä]rmepump|varmepumpe|тепловой.?насос|тепловий.?насос/i;
// The states a printer's main sensor reports (IPP and the like name it after the printer, without "status").
const WP_PRINTER_STATES = /^(idle|printing|processing|stopped|ready|sleep|sleeping|warming_?up|offline|paused|busy|error)$/i;
const wpTextual = (st) => !st.attributes?.unit_of_measurement && !(st.state !== "" && Number.isFinite(Number(st.state)));

// The tile kind of an entity, or null when it makes no tile.
const wpKind = (hass, id) => {
  const st = hass.states?.[id];
  if (!st) return null;
  const d = wpDomain(id);
  const dc = st.attributes?.device_class;
  const platform = hass.entities?.[id]?.platform;
  // Found by their integration or their name (ha-ev-charger-card, ha-water-pump-card, the printer cards, ha-mailbox-card).
  if (d === "sensor" && wpTextual(st) && !["timestamp", "duration"].includes(dc)) {
    if (/(status|state|charger|charging)/.test(wpNorm(id).replace(/ /g, "_")) && WP_KINDS.evStateOf(st.state) !== undefined && wpIsEvDevice(hass, id)) return "ev_charger";
    if (WP_PRINTER_PLATFORMS.has(platform) && (WP_PRINTER_STATE.test(id) || WP_PRINTER_STATES.test(st.state))) return "printer";
  }
  if (d === "switch" || d === "input_boolean") {
    const text = wpDevText(hass, id);
    if (WP_PUMP_RE.test(text) && !WP_HEAT_PUMP_RE.test(text)) return "pump";
  }
  if (d === "binary_sensor" && WP_MAILBOX_RE.test(`${wpNorm(id)} ${st.attributes?.friendly_name || ""}`)) return "mailbox";
  switch (d) {
    case "light":
    case "cover":
    case "climate":
    case "fan":
    case "media_player":
    case "lock":
    case "alarm_control_panel":
    case "water_heater":
    case "humidifier":
    case "vacuum":
    case "lawn_mower":
    case "camera":
    case "scene":
      return d;
    case "switch":
      return dc === "outlet" || WP_PLUG_RE.test(`${id} ${st.attributes?.friendly_name || ""}`) ? "plug" : "switch";
    case "input_boolean":
      return "switch";
    case "binary_sensor":
      if (WP_CONTACT_DC.has(dc)) return "contact";
      if (WP_MOTION_DC.has(dc)) return "motion";
      if (dc === "moisture") return "leak";
      if (WP_SAFETY_DC[dc]) return "safety";
      return null;
    case "sensor":
    case "select":
      // An appliance's state or programme (text), not its progress, remaining time or start time.
      if (!WP_APPLIANCE_STATE.test(wpNorm(id))) return null;
      if (st.attributes?.unit_of_measurement || ["timestamp", "duration"].includes(dc)) return null;
      return d === "sensor" && st.state !== "" && Number.isFinite(Number(st.state)) ? null : "appliance";
    default:
      return null;
  }
};

// device_id → its entity ids, built once per hass object.
let wpDevCache = { hass: null, map: null };
const wpDeviceEntities = (hass) => {
  if (wpDevCache.hass === hass.entities && wpDevCache.map) return wpDevCache.map;
  const map = {};
  for (const [id, e] of Object.entries(hass.entities || {})) if (e.device_id) (map[e.device_id] ||= []).push(id);
  wpDevCache = { hass: hass.entities, map };
  return map;
};

const wpIsApplianceSensor = (hass, id, devEnts) => {
  if (WP_PRINTER_PLATFORMS.has(hass.entities?.[id]?.platform)) return true;
  const name = hass.states?.[id]?.attributes?.friendly_name;
  if (WP_APPLIANCE_WORDS.test(wpNorm(id)) || WP_APPLIANCE_WORDS.test(wpNorm(name))) return true;
  const dev = hass.entities?.[id]?.device_id;
  if (!dev) return false;
  for (const sib of devEnts[dev] || []) {
    if (sib === id) continue;
    const dom = wpDomain(sib);
    const cat = hass.entities?.[sib]?.entity_category;
    const setting = WP_SENSOR_SETTING.test(wpNorm(sib)) || WP_SENSOR_SETTING.test(wpNorm(hass.states?.[sib]?.attributes?.friendly_name));
    if (WP_APPLIANCE_DOMAINS.has(dom) && (dom !== "number" || (!cat && !setting))) return true;
    if ((dom === "select" || dom === "sensor") && !cat && WP_APPLIANCE_STATE.test(wpNorm(sib))) return true;
  }
  return false;
};

// Excluded from automatic detection (an explicit `include` still adds it).
const wpSkip = (hass, id, devEnts) => {
  const e = hass.entities?.[id];
  if (!e) return true;
  if (e.entity_category || e.hidden || e.hidden_by || e.platform === "mobile_app") return true;
  const d = wpDomain(id);
  // A plain switch of a rich device (purifier LED, child lock, a light's "do not disturb")…
  if ((d === "switch" || d === "input_boolean") && e.device_id) {
    for (const sib of devEnts[e.device_id] || []) if (sib !== id && WP_PRIMARY.has(wpDomain(sib)) && !hass.entities?.[sib]?.entity_category) return true;
  }
  return false;
};

// The power reading (W) of a plug: a power sensor on the same device.
const wpPowerOf = (hass, id, devEnts) => {
  const dev = hass.entities?.[id]?.device_id;
  if (!dev) return null;
  for (const sib of devEnts[dev] || []) {
    const st = hass.states?.[sib];
    if (sib.startsWith("sensor.") && st?.attributes?.device_class === "power" && wpAvailable(st)) {
      const v = Number(st.state);
      if (Number.isFinite(v)) return st.attributes.unit_of_measurement === "kW" ? v * 1000 : v;
    }
  }
  return null;
};

// area_id → its entity ids (the entity's area, else its device's), built once per registry: the room screens and the
// update filter read only their own entities instead of scanning every state of the install on each update.
let wpAreaCache = { entities: null, devices: null, map: null };
const wpAreaEntities = (hass) => {
  const c = wpAreaCache;
  if (c.map && c.entities === hass.entities && c.devices === hass.devices) return c.map;
  const map = {};
  for (const id of Object.keys(hass.entities || {})) {
    const a = wpAreaOf(hass, id);
    if (a) (map[a] ||= []).push(id);
  }
  wpAreaCache = { entities: hass.entities, devices: hass.devices, map };
  return map;
};

// Explicit sources may be outside the room or absent from the registry (template sensors).
const WP_AMBIENT = ["temperature", "humidity"];
const wpSources = (value) => new Set((Array.isArray(value) ? value : [value]).filter((id) => typeof id === "string" && id.startsWith("sensor.")));

// Every entity a screen can show or read, for the listed rooms: their entities (power sensors of plugs included,
// through their device), what `include`, `group` and `hero` add. An update that changes none of them is skipped.
const wpWatched = (hass, rooms, config = {}) => {
  const byArea = wpAreaEntities(hass);
  const out = new Set();
  for (const r of rooms) {
    for (const id of byArea[r.id] || []) out.add(id);
    const o = config.rooms?.[r.id] || {};
    for (const id of o.include || []) out.add(id);
    for (const key of WP_AMBIENT) for (const id of wpSources(o[key])) out.add(id);
    for (const m of Object.values(o.group || {})) for (const id of m || []) out.add(id);
    if (typeof o.hero === "string") out.add(o.hero);
  }
  if (typeof config.hero === "string") out.add(config.hero);
  return out;
};

// Areas holding something to show (a tile or an ambient reading), built once per registry.
let wpFilledCache = { entities: null, devices: null, set: null };
const wpFilledAreas = (hass) => {
  const c = wpFilledCache;
  if (c.set && c.entities === hass.entities && c.devices === hass.devices) return c.set;
  const devEnts = wpDeviceEntities(hass);
  const set = new Set();
  for (const [area, ids] of Object.entries(wpAreaEntities(hass))) {
    const some = ids.some((id) => {
      const st = hass.states?.[id];
      if (!st) return false;
      if (id.startsWith("sensor.") && WP_ENV_DC[st.attributes?.device_class] && !hass.entities?.[id]?.entity_category) return true;
      return !!wpKind(hass, id) && !wpSkip(hass, id, devEnts);
    });
    if (some) set.add(area);
  }
  wpFilledCache = { entities: hass.entities, devices: hass.devices, set };
  return set;
};

// The ordered list of rooms: `areas` (order and choice) when set, else every area holding something to show (every
// area with `show_empty_areas: true`) by floor level then name. A room given entities by `include` always shows.
const wpRooms = (hass, config = {}) => {
  const areas = hass.areas || {};
  const exclude = new Set(config.exclude_areas || []);
  let ids;
  if (Array.isArray(config.areas) && config.areas.length) ids = config.areas.filter((a) => areas[a]);
  else {
    const level = (a) => hass.floors?.[areas[a].floor_id]?.level ?? 0;
    ids = Object.keys(areas).sort((a, b) => level(a) - level(b) || (areas[a].name || a).localeCompare(areas[b].name || b));
    if (!config.show_empty_areas) {
      const filled = wpFilledAreas(hass);
      ids = ids.filter((a) => filled.has(a) || config.rooms?.[a]?.include?.length || config.rooms?.[a]?.show === true || WP_AMBIENT.some((key) => wpSources(config.rooms?.[a]?.[key]).size));
    }
    // `room_order`: these rooms first, in this order (the bar reordered from the panel); every other room after them, so
    // an area added later still shows.
    const order = Array.isArray(config.room_order) ? config.room_order : [];
    if (order.length) {
      const at = (a) => (order.includes(a) ? order.indexOf(a) : order.length);
      ids = ids.map((a, i) => [a, i]).sort((x, y) => at(x[0]) - at(y[0]) || x[1] - y[1]).map(([a]) => a);
    }
  }
  return ids
    .filter((a) => !exclude.has(a))
    .map((a) => {
      const o = config.rooms?.[a] || {};
      const area = areas[a];
      const type = o.room_type && o.room_type !== "auto" ? o.room_type : wpGuessRoomType(hass, area);
      return { id: a, name: o.name || area.name || a, icon: o.icon || area.icon || WP_ROOM_ICONS[type] || "mdi:texture-box", type, area };
    });
};
// ── Sub-types: what the device is, as its own ha-* card tells (the picture and the icon follow) ──
const WP_APPLIANCE_ICONS = {
  washer: "mdi:washing-machine",
  washer_dryer: "mdi:washing-machine",
  dryer: "mdi:tumble-dryer",
  dishwasher: "mdi:dishwasher",
  oven: "mdi:stove",
  microwave: "mdi:microwave",
  hob: "mdi:stove",
  hood: "mdi:range-hood",
  coffee_maker: "mdi:coffee-maker-outline",
  fridge: "mdi:fridge-outline",
  freezer: "mdi:snowflake-thermometer",
  wine_cooler: "mdi:bottle-wine-outline",
};
const WP_PURIFIER_RE = /purif|air.?cleaner|air.?filter|epurateur|luftreiniger|purificador|purificatore|luchtreiniger/i;
// { type, icon } or null: a light's fixture, a plug's appliance, an appliance's kind, a purifier, an air conditioner…
// Found from names only (cached per registry, as wpDevText), but for climate and humidifiers (read from their attributes).
let wpSubCache = { entities: null, devices: null, map: null };
const wpSubtype = (hass, id, kind) => {
  if (kind === "climate" || kind === "humidifier") return wpSubtypeOf(hass, id, kind);
  const c = wpSubCache;
  if (c.entities !== hass.entities || c.devices !== hass.devices) wpSubCache = { entities: hass.entities, devices: hass.devices, map: new Map() };
  const key = `${kind} ${id}`;
  const map = wpSubCache.map;
  if (!map.has(key)) map.set(key, wpSubtypeOf(hass, id, kind));
  return map.get(key);
};
const wpSubtypeOf = (hass, id, kind) => {
  const st = hass.states?.[id];
  if (!st) return null;
  const text = wpDevText(hass, id);
  switch (kind) {
    case "light": {
      const k = WP_KINDS.lcKindOf(`${st.attributes?.friendly_name || ""} ${wpDevOf(hass, id)?.name || ""} ${wpDevOf(hass, id)?.model || ""}`);
      // A "spot" is a garden spot on ha-light-card: indoor spots keep the bulb.
      return k === "bulb" || k === "spot" ? null : { type: k, icon: WP_KINDS.LC_KIND_ICONS[k] };
    }
    case "plug":
    case "switch": {
      const k = WP_KINDS.pdKindOf(text);
      return k === "plug" || k === "multiplug" ? null : { type: k, icon: WP_KINDS.PD_KIND_ICONS[k] };
    }
    case "appliance": {
      const k = wpApplianceKind(text);
      return { type: k, icon: WP_APPLIANCE_ICONS[k] };
    }
    case "fan":
      return WP_PURIFIER_RE.test(text) ? { type: "purifier", icon: "mdi:air-purifier" } : null;
    // As the picture (pictures.js): an air conditioner cools or dries.
    case "climate":
      return (st.attributes?.hvac_modes || []).some((m) => m === "cool" || m === "dry") ? { type: "aircon", icon: "mdi:air-conditioner" } : null;
    case "humidifier":
      return st.attributes?.device_class === "dehumidifier" ? { type: "dehumidifier", icon: "mdi:air-humidifier-off" } : null;
    case "printer":
      return WP_PRINTER_3D.has(hass.entities?.[id]?.platform) ? { type: "3d", icon: "mdi:printer-3d" } : null;
    default:
      return null;
  }
};

// ── The room type (its picture), guessed from the area's name, else from what is in it ──
// Each hint counts once per entity: the type with the most hints wins, in this order on a tie.
const WP_ROOM_HINTS = [
  ["laundry", /wash(ing)?.?machine|washer|lave.?linge|dryer|s[eè]che.?linge|waschmaschine|trockner|lavadora|lavatrice|laundry|buanderie/i],
  ["kitchen", /\boven\b|four.?(?:[aà].?pyrolyse|encastrable|multifonction|vapeur)|backofen|dish.?wash|lave.?vaisselle|sp[uü]lmaschine|fridge|frigo|r[eé]frig|k[uü]hlschrank|micro.?wave|micro.?ondes|mikrowelle|coffee|caf[eé]|kaffee|kettle|bouilloire|\bhood\b|hotte|\bhob\b|cooktop|toaster|grille.?pain|air.?fr[iy]|friteuse|cuisine|kitchen/i],
  ["bathroom", /shower|douche|dusche|bath|baignoire|towel|s[eè]che.?serviette|handtuch|lavabo|sink|vasque/i],
  ["toilets", /toilet|\bwc\b|toilette/i],
  ["garage", /garage|wallbox|ev.?charger|borne|ladestation|\bcar\b|voiture/i],
  ["office", /\bdesk\b|bureau|schreibtisch|\bpc\b|computer|ordinateur|monitor|printer|imprimante|drucker|laptop/i],
  ["bedroom", /\bbed\b|bedside|nightstand|chevet|nachttisch/i],
  ["living", /\btv\b|t[ée]l[ée]vis|television|fernseher|sofa|canap[eé]|soundbar|apple.?tv|chromecast|playstation|xbox/i],
  ["entry", /front.?door|porte.?d.?entr[ée]e|entrance|doorbell|sonnette|interphone|haust[uü]r/i],
];
let wpTypeCache = { entities: null, devices: null, areas: null, map: null };
const wpGuessRoomType = (hass, area) => {
  const byName = rcGuessRoomType(area);
  if (byName !== "none" || !area) return byName;
  const c = wpTypeCache;
  if (c.entities !== hass.entities || c.devices !== hass.devices || c.areas !== hass.areas) wpTypeCache = { entities: hass.entities, devices: hass.devices, areas: hass.areas, map: new Map() };
  const map = wpTypeCache.map;
  if (map.has(area.area_id)) return map.get(area.area_id);
  // Each hint counts once per device (a washing machine with ten entities is one washing machine).
  const hits = new Map();
  for (const id of wpAreaEntities(hass)[area.area_id] || []) {
    const e = hass.entities?.[id];
    if (!hass.states?.[id] || e?.entity_category || e?.hidden) continue;
    const key = e?.device_id || id;
    const text = wpDevText(hass, id);
    const got = hits.get(key) || new Set();
    for (const [type, re] of WP_ROOM_HINTS) if (re.test(text)) got.add(type);
    if (hass.states[id].attributes?.device_class === "garage_door") got.add("garage");
    hits.set(key, got);
  }
  const score = new Map();
  for (const got of hits.values()) for (const type of got) score.set(type, (score.get(type) || 0) + 1);
  let best = "none";
  let n = 0;
  for (const [type] of WP_ROOM_HINTS) if ((score.get(type) || 0) > n) [best, n] = [type, score.get(type)];
  map.set(area.area_id, best);
  return best;
};

// A room type's name; a type set in YAML that the panel does not draw keeps its own word.
const wpTypeLabel = (lang, type) => (`type_${type}` in WP_I18N.en ? wpT(lang, `type_${type}`) : String(type));

const WP_ROOM_ICONS = {
  living: "mdi:sofa-outline",
  bedroom: "mdi:bed-outline",
  kids: "mdi:teddy-bear",
  kitchen: "mdi:stove",
  dining: "mdi:table-chair",
  bathroom: "mdi:shower",
  toilets: "mdi:toilet",
  hallway: "mdi:shoe-print",
  entry: "mdi:door",
  office: "mdi:desk",
  laundry: "mdi:washing-machine",
  garage: "mdi:garage",
  none: "mdi:texture-box",
};

// Everything the room screen needs: { tiles, env, detected, hidden }.
// A tile: { id, kind, name, large, pin, group: [ids], auto }.
const wpRoomData = (hass, room, config = {}) => {
  const o = config.rooms?.[room.id] || {};
  const devEnts = wpDeviceEntities(hass);
  const hide = new Set(o.hide || []);
  const pins = o.pin || [];
  const large = new Set(o.large || []);
  const grouped = new Set(Object.values(o.group || {}).flat());
  const env = { temperature: [], humidity: [], co2: [], pm25: [] };
  const read = (key, id, st) => {
    if (hide.has(id) || !wpAvailable(st) || !String(st.state ?? "").trim()) return;
    const value = Number(st.state);
    if (Number.isFinite(value)) env[key].push(value);
  };
  for (const key of WP_AMBIENT) {
    for (const id of wpSources(o[key])) {
      const st = hass.states?.[id];
      const dc = st?.attributes?.device_class;
      if (!dc || dc === key) read(key, id, st);
    }
  }
  const found = [];
  for (const id of wpAreaEntities(hass)[room.id] || []) {
    const st = hass.states?.[id];
    if (!st) continue;
    const dc = st.attributes?.device_class;
    if (id.startsWith("sensor.") && WP_ENV_DC[dc] && !hass.entities?.[id]?.entity_category) {
      if ((!WP_AMBIENT.includes(dc) || o[dc] == null) && !wpIsApplianceSensor(hass, id, devEnts)) read(WP_ENV_DC[dc], id, st);
      continue;
    }
    const kind = wpKind(hass, id);
    if (!kind || wpSkip(hass, id, devEnts)) continue;
    found.push(id);
  }
  // One tile per device for an appliance (its operation state rather than its programme selectors), an EV charger and
  // a printer (their status); the switches of an EV charger are its settings (pause, lock…).
  const ONE = new Set(["appliance", "ev_charger", "printer"]);
  const kindOf = new Map(found.map((id) => [id, wpKind(hass, id)]));
  const bestOf = new Map();
  const rankOf = (id) => (id.startsWith("sensor.") ? (/\b(operation|op) state\b|\bstatus\b/.test(wpNorm(id)) ? 0 : 1) : 2);
  for (const id of found) {
    const dev = hass.entities?.[id]?.device_id;
    const kind = kindOf.get(id);
    if (!dev || !ONE.has(kind)) continue;
    const best = bestOf.get(`${dev} ${kind}`);
    if (!best || rankOf(id) < rankOf(best)) bestOf.set(`${dev} ${kind}`, id);
  }
  const evDevs = new Set([...bestOf.keys()].filter((k) => k.endsWith(" ev_charger")).map((k) => k.split(" ")[0]));
  for (let i = found.length - 1; i >= 0; i--) {
    const id = found[i];
    const dev = hass.entities?.[id]?.device_id;
    const kind = kindOf.get(id);
    if (!dev) continue;
    if (ONE.has(kind) && bestOf.get(`${dev} ${kind}`) !== id) found.splice(i, 1);
    else if (evDevs.has(dev) && (kind === "switch" || kind === "plug")) found.splice(i, 1);
  }
  const included = (o.include || []).filter((id) => hass.states?.[id] && !found.includes(id));
  const all = [...found, ...included];
  const detected = found.length;
  const hidden = all.filter((id) => hide.has(id)).length;
  const order = o.order || [];
  const rank = (t) => {
    const p = pins.indexOf(t.id);
    if (p >= 0) return p - 1000;
    const byId = order.indexOf(t.id);
    if (byId >= 0) return byId - 500;
    const byKind = order.indexOf(t.kind);
    return byKind >= 0 ? byKind : 100 + WP_KIND_ORDER.indexOf(t.kind);
  };
  const tiles = all
    .filter((id) => !hide.has(id) && !grouped.has(id))
    .map((id) => ({
      id,
      kind: wpKind(hass, id) || "other",
      name: wpCleanName(wpName(hass, id), room.name),
      large: large.has(id),
      pin: pins.includes(id),
      group: (o.group?.[id] || []).filter((g) => hass.states?.[g]),
      auto: found.includes(id),
      power: wpPowerOf(hass, id, devEnts),
    }))
    .map((t) => ({ ...t, sub: wpSubtype(hass, t.id, t.kind) }))
    .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
  const avg = (list) => (list.length ? list.reduce((s, v) => s + v, 0) / list.length : null);
  return {
    tiles,
    env: { temperature: avg(env.temperature), humidity: avg(env.humidity), co2: avg(env.co2), pm25: avg(env.pm25) },
    detected,
    hidden,
  };
};

// Wet rooms live with more humidity (70 % there, 65 % elsewhere).
const wpHumidHigh = (room) => (["bathroom", "laundry", "toilets"].includes(room.type) ? 70 : 65);

// What needs a look in a room, worst first: [{ tone, label, detail, id }].
const wpRoomAlerts = (hass, room, data) => {
  const out = [];
  const on = (id) => hass.states?.[id]?.state === "on";
  for (const t of data.tiles) {
    const st = hass.states[t.id];
    if (t.kind === "leak" && on(t.id)) out.push({ tone: "alert", key: "leak", id: t.id, name: t.name });
    if (t.kind === "safety" && on(t.id)) out.push({ tone: "alert", key: WP_SAFETY_DC[st.attributes?.device_class] || "smoke", id: t.id, name: t.name });
    if (t.kind === "contact" && on(t.id)) {
      const dc = st.attributes?.device_class;
      out.push({ tone: "open", key: dc === "window" ? "window_open" : "door_open", id: t.id, name: t.name });
    }
    if (t.kind === "lock" && st.state === "unlocked") out.push({ tone: "warm", key: "unlocked", id: t.id, name: t.name });
    if (t.kind === "mailbox" && on(t.id)) out.push({ tone: "open", key: "mail_in", id: t.id, name: t.name });
  }
  if (data.env.co2 != null && data.env.co2 >= 1000) out.push({ tone: data.env.co2 >= 1400 ? "alert" : "warm", key: "co2_high", value: data.env.co2 });
  if (data.env.humidity != null && data.env.humidity >= wpHumidHigh(room)) out.push({ tone: "warm", key: "humid", value: data.env.humidity });
  const w = { alert: 0, warm: 1, open: 2 };
  return out.sort((a, b) => w[a.tone] - w[b.tone]);
};

// The hero of a room: `hero: false` none, `hero: <entity>` that entity, else (auto) what matters most right now:
// a leak, stale air, an unlocked door, high humidity, a player playing, the heating, else the temperature.
// Returns { type, id?, … } or null.
const wpPickHero = (hass, room, data, config = {}) => {
  const o = config.rooms?.[room.id] || {};
  const setting = o.hero ?? config.hero ?? "auto";
  if (setting === false || setting === "none") return null;
  const st = (id) => hass.states?.[id];
  if (typeof setting === "string" && setting.includes(".")) return st(setting) ? { type: "entity", id: setting } : null;
  const first = (kind, test = () => true) => data.tiles.find((t) => t.kind === kind && test(st(t.id)));
  const alarm = first("safety", (s) => s.state === "on");
  if (alarm) return { type: "leak", id: alarm.id, key: WP_SAFETY_DC[st(alarm.id).attributes?.device_class] || "smoke" };
  const leak = first("leak", (s) => s.state === "on");
  if (leak) return { type: "leak", id: leak.id };
  if (data.env.co2 != null && data.env.co2 >= 1000) return { type: "co2" };
  const lock = first("lock", (s) => s.state !== "locked");
  if (lock) return { type: "entity", id: lock.id };
  if (data.env.humidity != null && data.env.humidity >= wpHumidHigh(room)) return { type: "humidity" };
  const media = first("media_player", (s) => s.state === "playing");
  if (media) return { type: "entity", id: media.id };
  const climate = first("climate", (s) => wpAvailable(s));
  if (climate) return { type: "entity", id: climate.id };
  if (data.env.temperature != null) return { type: "temperature" };
  return null;
};
