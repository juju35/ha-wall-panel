import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass } from "./hass.mjs";
import { load } from "./load.mjs";

const W = load();
const plain = (v) => JSON.parse(JSON.stringify(v));
const roomOf = (hass, id, config = {}) => W.wpRooms(hass, config).find((r) => r.id === id);
const ids = (data) => data.tiles.map((t) => t.id);

test("every area is a room, its type guessed from its name", () => {
  const hass = makeHass();
  const rooms = W.wpRooms(hass);
  assert.deepEqual(plain(rooms.map((r) => r.id).sort()), ["bathroom", "entrance", "living_room"]);
  assert.equal(roomOf(hass, "living_room").type, "living");
  assert.equal(roomOf(hass, "bathroom").type, "bathroom");
  assert.equal(roomOf(hass, "entrance").icon, "mdi:door");
});

test("areas: order and choice; exclude_areas", () => {
  const hass = makeHass();
  assert.deepEqual(plain(W.wpRooms(hass, { areas: ["entrance", "living_room"] }).map((r) => r.id)), ["entrance", "living_room"]);
  assert.ok(!W.wpRooms(hass, { exclude_areas: ["bathroom"] }).some((r) => r.id === "bathroom"));
});

test("detection: device area, config/hidden/mobile app left out, a rich device's plain switch left out", () => {
  const hass = makeHass();
  const data = W.wpRoomData(hass, roomOf(hass, "living_room"));
  const got = ids(data);
  for (const id of ["light.living_room_ceiling", "light.lamp", "cover.living_room_shutter", "fan.purifier", "switch.tv_plug", "media_player.living_room_tv"]) assert.ok(got.includes(id), id);
  for (const id of ["switch.purifier_led", "switch.purifier_child_lock", "sensor.phone_battery", "binary_sensor.living_room_hidden"]) assert.ok(!got.includes(id), id);
  assert.equal(data.tiles.find((t) => t.id === "switch.tv_plug").kind, "plug");
  assert.equal(data.tiles.find((t) => t.id === "switch.tv_plug").power, 42);
});

test("tiles in kind order, names without the room", () => {
  const hass = makeHass();
  const data = W.wpRoomData(hass, roomOf(hass, "living_room"));
  assert.deepEqual(
    plain(data.tiles.map((t) => t.kind)),
    ["light", "light", "cover", "fan", "media_player", "plug"],
  );
  assert.equal(data.tiles.find((t) => t.id === "light.living_room_ceiling").name, "Ceiling");
});

test("ambient readings averaged, an appliance's sensor ignored", () => {
  const hass = makeHass();
  const bath = W.wpRoomData(hass, roomOf(hass, "bathroom"));
  assert.equal(bath.env.temperature, 23.8, "the water heater's 62° is not the room's air");
  assert.equal(bath.env.humidity, 74);
  const living = W.wpRoomData(hass, roomOf(hass, "living_room"));
  assert.equal(living.env.temperature, 21.4);
});

test("rooms options: hide, pin, include, large, group, order", () => {
  const hass = makeHass();
  const config = {
    rooms: {
      living_room: {
        hide: ["light.lamp"],
        pin: ["switch.tv_plug"],
        include: ["water_heater.boiler"],
        large: ["cover.living_room_shutter"],
        group: { "light.living_room_ceiling": ["fan.purifier"] },
      },
    },
  };
  const data = W.wpRoomData(hass, roomOf(hass, "living_room", config), config);
  const got = ids(data);
  assert.equal(got[0], "switch.tv_plug", "pinned first");
  assert.ok(!got.includes("light.lamp"), "hidden");
  assert.ok(got.includes("water_heater.boiler"), "included from another room");
  assert.ok(!got.includes("fan.purifier"), "grouped into the ceiling light");
  assert.deepEqual(plain(data.tiles.find((t) => t.id === "light.living_room_ceiling").group), ["fan.purifier"]);
  assert.equal(data.tiles.find((t) => t.id === "cover.living_room_shutter").large, true);
  assert.equal(data.hidden, 1);
  const ordered = W.wpRoomData(hass, roomOf(hass, "living_room"), { rooms: { living_room: { order: ["media_player", "cover"] } } });
  assert.deepEqual(plain(ordered.tiles.slice(0, 2).map((t) => t.kind)), ["media_player", "cover"]);
});

test("alerts and hero: the unlocked door, the humid bathroom, the temperature", () => {
  const hass = makeHass();
  const entry = roomOf(hass, "entrance");
  const entryData = W.wpRoomData(hass, entry);
  assert.deepEqual(plain(W.wpRoomAlerts(hass, entry, entryData).map((a) => a.key).sort()), ["door_open", "unlocked"]);
  assert.deepEqual(plain(W.wpPickHero(hass, entry, entryData)), { type: "entity", id: "lock.front_door" });
  const bath = roomOf(hass, "bathroom");
  assert.deepEqual(plain(W.wpPickHero(hass, bath, W.wpRoomData(hass, bath))), { type: "humidity" });
  const living = roomOf(hass, "living_room");
  assert.deepEqual(plain(W.wpPickHero(hass, living, W.wpRoomData(hass, living))), { type: "temperature" });
  assert.equal(W.wpPickHero(hass, living, W.wpRoomData(hass, living), { hero: false }), null);
  assert.deepEqual(plain(W.wpPickHero(hass, living, W.wpRoomData(hass, living), { rooms: { living_room: { hero: "fan.purifier" } } })), { type: "entity", id: "fan.purifier" });
});

test("tile views: tone, level, state line", () => {
  const hass = makeHass();
  const data = W.wpRoomData(hass, roomOf(hass, "living_room"));
  const v = (id) => W.wpTileView(hass, "en", data.tiles.find((t) => t.id === id));
  assert.equal(v("light.living_room_ceiling").tone, "warm");
  assert.equal(v("light.living_room_ceiling").lvl, 80);
  assert.equal(v("light.lamp").tone, "idle");
  assert.equal(v("cover.living_room_shutter").tone, "open");
  assert.equal(v("cover.living_room_shutter").lvl, 40);
  assert.match(v("switch.tv_plug").state, /42 W/);
  assert.equal(W.wpTapAction({ kind: "light" }), "toggle");
  assert.equal(W.wpTapAction({ kind: "cover" }), "detail");
  assert.equal(W.wpTapAction({ kind: "scene" }), "scene");
});

test("layout and navigation", () => {
  assert.equal(W.wpLayoutFor("auto", 480, 480), "square");
  assert.equal(W.wpLayoutFor("auto", 720, 360), "landscape");
  assert.equal(W.wpLayoutFor("auto", 375, 667), "portrait");
  assert.equal(W.wpLayoutFor("x2i", 480, 480), "landscape");
  assert.equal(W.wpLayoutFor("nspanel-86", 720, 360), "square");
  assert.equal(W.wpNavFor("auto", "landscape"), "left");
  assert.equal(W.wpNavFor("auto", "square"), "bottom");
  assert.equal(W.wpNavFor("auto", "portrait"), "bottom");
  assert.equal(W.wpNavFor("left", "square"), "left");
  assert.equal(W.wpNavFor({ landscape: "bottom" }, "landscape"), "bottom");
  assert.equal(W.wpNavFor({ landscape: "bottom" }, "square"), "bottom");
  assert.equal(W.wpNavFor("hidden", "portrait"), "hidden");
});

test("smoke, gas and CO detectors: a tile, an alert and the hero when they trip", () => {
  const hass = makeHass();
  hass.entities["binary_sensor.kitchen_smoke"] = { area_id: "living_room" };
  hass.states["binary_sensor.kitchen_smoke"] = { entity_id: "binary_sensor.kitchen_smoke", state: "on", attributes: { friendly_name: "Smoke", device_class: "smoke" } };
  const room = roomOf(hass, "living_room");
  const data = W.wpRoomData(hass, room);
  assert.equal(data.tiles.find((t) => t.id === "binary_sensor.kitchen_smoke").kind, "safety");
  assert.equal(W.wpRoomAlerts(hass, room, data)[0].key, "smoke");
  assert.equal(W.wpPickHero(hass, room, data).key, "smoke");
});

test("one appliance tile per device: the operation state, not the programme selectors or the progress", () => {
  const hass = makeHass();
  const add = (id, state, attributes = {}) => {
    hass.entities[id] = { device_id: "dishwasher" };
    hass.states[id] = { entity_id: id, state, attributes };
  };
  hass.devices.dishwasher = { area_id: "living_room" };
  add("select.dishwasher_selected_program", "eco_50");
  add("select.dishwasher_active_program", "eco_50");
  add("sensor.dishwasher_operation_state", "run", { device_class: "enum" });
  add("sensor.dishwasher_program_progress", "40", { unit_of_measurement: "%" });
  add("sensor.dishwasher_program_finish_time", "2026-01-01T12:00:00Z", { device_class: "timestamp" });
  const apps = W.wpRoomData(hass, roomOf(hass, "living_room")).tiles.filter((t) => t.kind === "appliance");
  assert.deepEqual(plain(apps.map((t) => t.id)), ["sensor.dishwasher_operation_state"]);
});

test("updates: the watched set holds the rooms' entities, a plug's power sensor through its device, and the overrides", () => {
  const hass = makeHass();
  const config = { rooms: { living_room: { include: ["sensor.elsewhere"], group: { "light.lamp": ["light.far"] } } } };
  const w = W.wpWatched(hass, W.wpRooms(hass, config), config);
  for (const id of ["light.lamp", "sensor.tv_plug_power", "sensor.bathroom_humidity", "sensor.elsewhere", "light.far"]) assert.ok(w.has(id), id);
  assert.ok(!w.has("sensor.not_there"));
  // Built once per registry.
  assert.equal(W.wpAreaEntities(hass), W.wpAreaEntities(hass));
});

test("areas with nothing to show are left out unless asked for", () => {
  const hass = makeHass();
  hass.areas.garden = { area_id: "garden", name: "Garden" };
  hass.areas.attic = { area_id: "attic", name: "Attic" };
  hass.entities["sensor.attic_battery"] = { area_id: "attic" };
  hass.states["sensor.attic_battery"] = { entity_id: "sensor.attic_battery", state: "80", attributes: { device_class: "battery" } };
  const ids = (config) => W.wpRooms(hass, config).map((r) => r.id);
  assert.ok(!ids({}).includes("garden") && !ids({}).includes("attic"));
  assert.ok(ids({}).includes("living_room"));
  assert.ok(ids({ show_empty_areas: true }).includes("garden"));
  assert.ok(ids({ areas: ["garden", "living_room"] }).includes("garden"));
  assert.ok(ids({ rooms: { garden: { include: ["light.lamp"] } } }).includes("garden"));
});

test("screensaver: night follows the dark theme, always always, false never", () => {
  assert.equal(W.wpSaverOn("night", true), true);
  assert.equal(W.wpSaverOn(undefined, true), true);
  assert.equal(W.wpSaverOn("night", false), false);
  assert.equal(W.wpSaverOn("always", false), true);
  assert.equal(W.wpSaverOn(false, true), false);
});

test("sub-types: a fixture, an appliance on a plug, a purifier, an air conditioner; their icons", () => {
  const hass = makeHass();
  hass.states["switch.coffee"] = { entity_id: "switch.coffee", state: "off", attributes: { friendly_name: "Coffee machine plug", device_class: "outlet" } };
  hass.entities["switch.coffee"] = { area_id: "living_room" };
  hass.states["climate.ac"] = { entity_id: "climate.ac", state: "cool", attributes: { friendly_name: "AC", hvac_modes: ["off", "cool", "heat"] } };
  hass.entities["climate.ac"] = { area_id: "living_room" };
  const tiles = W.wpRoomData(hass, roomOf(hass, "living_room")).tiles;
  const sub = (id) => tiles.find((t) => t.id === id).sub;
  assert.equal(sub("light.lamp").type, "floor");
  assert.equal(sub("switch.coffee").type, "coffee");
  assert.equal(sub("fan.purifier").icon, "mdi:air-purifier");
  assert.equal(sub("climate.ac").type, "aircon");
  assert.equal(sub("light.living_room_ceiling").type, "ceiling");
  assert.equal(sub("switch.tv_plug"), null);
  const view = W.wpTileView(hass, "en", tiles.find((t) => t.id === "switch.coffee"));
  assert.equal(view.icon, "mdi:coffee-maker-outline");
});

test("new kinds: an EV charger (one tile, its switches left out), a pump, a printer, a mailbox and its alert", () => {
  const hass = makeHass();
  hass.areas.garage = { area_id: "garage", name: "Garage" };
  hass.devices.box = { area_id: "garage", name: "Wallbox", manufacturer: "Easee" };
  hass.devices.prn = { area_id: "garage", name: "Printer" };
  const add = (id, state, attributes = {}, entity = {}) => {
    hass.entities[id] = { area_id: "garage", ...entity };
    hass.states[id] = { entity_id: id, state, attributes };
  };
  add("sensor.wallbox_status", "charging", {}, { device_id: "box", platform: "easee" });
  add("sensor.wallbox_power", "7.4", { unit_of_measurement: "kW", device_class: "power" }, { device_id: "box", platform: "easee" });
  add("switch.wallbox_paused", "off", {}, { device_id: "box", platform: "easee" });
  add("switch.sump_pump", "on", { friendly_name: "Sump pump" });
  add("sensor.printer_status", "printing", {}, { device_id: "prn", platform: "ipp" });
  add("binary_sensor.mailbox", "on", { friendly_name: "Mailbox", device_class: "opening" });
  const room = roomOf(hass, "garage");
  const data = W.wpRoomData(hass, room);
  const kinds = Object.fromEntries(data.tiles.map((t) => [t.id, t.kind]));
  assert.deepEqual(plain(kinds), { "sensor.wallbox_status": "ev_charger", "switch.sump_pump": "pump", "sensor.printer_status": "printer", "binary_sensor.mailbox": "mailbox" });
  assert.equal(W.wpTapAction({ kind: "pump" }), "toggle");
  assert.equal(W.wpTileView(hass, "en", data.tiles.find((t) => t.kind === "ev_charger")).tone, "open");
  assert.equal(W.wpTileView(hass, "en", data.tiles.find((t) => t.kind === "mailbox")).state, "Mail in the box");
  assert.deepEqual(plain(W.wpRoomAlerts(hass, room, data).map((a) => a.key)), ["mail_in"]);
  // Guessed from what is in it: the charger makes it a garage (its name already says so).
  hass.areas.garage.name = "Box";
  assert.equal(W.wpGuessRoomType(hass, hass.areas.garage), "garage");
});

test("room type from the devices when the name says nothing", () => {
  const hass = makeHass();
  hass.areas.r1 = { area_id: "r1", name: "Room 1" };
  const add = (id, name) => {
    hass.entities[id] = { area_id: "r1" };
    hass.states[id] = { entity_id: id, state: "off", attributes: { friendly_name: name } };
  };
  add("switch.washer", "Washing machine");
  add("light.r1", "Ceiling");
  assert.equal(W.wpGuessRoomType(hass, hass.areas.r1), "laundry");
  assert.equal(W.wpGuessRoomType(hass, hass.areas.living_room), "living");
  assert.equal(roomOf(hass, "r1").type, "laundry");
  assert.equal(roomOf(hass, "r1", { rooms: { r1: { room_type: "office" } } }).type, "office");
});

test("pictures: a standalone SVG for the devices the ha-* cards draw, none for the others", () => {
  const hass = makeHass();
  const tiles = W.wpRoomData(hass, roomOf(hass, "living_room")).tiles;
  const pic = (id) => W.wpPicture(hass, tiles.find((t) => t.id === id), { night: false, animate: true });
  for (const id of ["light.living_room_ceiling", "fan.purifier", "cover.living_room_shutter"]) {
    const p = pic(id);
    assert.ok(p?.doc.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'), id);
    assert.ok(!/<script/i.test(p.doc), id);
  }
  assert.equal(pic("switch.tv_plug"), null);
  assert.equal(pic("media_player.living_room_tv"), null);
  // Still: no animation runs.
  assert.match(W.wpPicture(hass, tiles.find((t) => t.id === "fan.purifier"), { animate: false }).doc, /animation:none!important/);
  assert.match(W.wpPicHtml(pic("fan.purifier")), /^<img class="pic k-device" src="data:image\/svg\+xml,/);
});

test("room_order: these rooms first, an area added later still shows; rooms.<area>.show shows an empty area", () => {
  const hass = makeHass();
  const ids = (config) => W.wpRooms(hass, config).map((r) => r.id);
  assert.deepEqual(plain(ids({ room_order: ["entrance", "bathroom"] })), ["entrance", "bathroom", "living_room"]);
  hass.areas.garden = { area_id: "garden", name: "Garden" };
  assert.ok(!ids({ room_order: ["entrance"] }).includes("garden"));
  assert.deepEqual(plain(ids({ room_order: ["entrance"], rooms: { garden: { show: true } } }).slice(0, 1)), ["entrance"]);
  assert.ok(ids({ rooms: { garden: { show: true } } }).includes("garden"));
});

test("no false kinds: a laptop charger or an inverter is no EV charger, a heat pump no pump; an IPP printer's main sensor is one", () => {
  const hass = makeHass();
  const add = (id, state, attrs = {}, ent = {}) => {
    hass.entities[id] = { area_id: "living_room", ...ent };
    hass.states[id] = { entity_id: id, state, attributes: attrs };
  };
  hass.devices.lap = { area_id: "living_room", name: "Laptop charger" };
  add("sensor.laptop_charger_state", "charging", {}, { device_id: "lap" });
  add("sensor.laptop_charger_power", "40", { device_class: "power", unit_of_measurement: "W" }, { device_id: "lap" });
  hass.devices.inv = { area_id: "living_room", name: "Fronius Symo" };
  add("sensor.fronius_inverter_state", "idle", {}, { device_id: "inv", platform: "fronius" });
  hass.devices.hp = { area_id: "living_room", name: "Heat pump" };
  add("switch.heat_pump_silent_mode", "off", { friendly_name: "Heat pump Silent mode" }, { device_id: "hp" });
  hass.devices.ipp = { area_id: "living_room", name: "HP OfficeJet" };
  add("sensor.hp_officejet", "idle", { friendly_name: "HP OfficeJet" }, { device_id: "ipp", platform: "ipp" });
  hass.devices.wb = { area_id: "living_room", name: "Garage wallbox" };
  add("sensor.garage_wallbox_status", "charging", {}, { device_id: "wb" });
  add("number.garage_wallbox_current_limit", "16", { unit_of_measurement: "A" }, { device_id: "wb" });
  const kind = (id) => W.wpKind(hass, id);
  assert.notEqual(kind("sensor.laptop_charger_state"), "ev_charger");
  assert.notEqual(kind("sensor.fronius_inverter_state"), "ev_charger");
  assert.equal(kind("switch.heat_pump_silent_mode"), "switch");
  assert.equal(kind("sensor.hp_officejet"), "printer");
  assert.equal(kind("sensor.garage_wallbox_status"), "ev_charger");
});

test("room type: hints count once per device", () => {
  const hass = makeHass();
  hass.areas.r2 = { area_id: "r2", name: "Room 2" };
  hass.devices.wm = { area_id: "r2", name: "Washing machine" };
  hass.devices.ov = { area_id: "r2", name: "Oven" };
  hass.devices.fr = { area_id: "r2", name: "Fridge" };
  const add = (id, dev) => {
    hass.entities[id] = { device_id: dev };
    hass.states[id] = { entity_id: id, state: "off", attributes: {} };
  };
  for (const n of ["a", "b", "c", "d", "e"]) add(`sensor.washer_${n}`, "wm");
  add("sensor.oven_state", "ov");
  add("sensor.fridge_state", "fr");
  assert.equal(W.wpGuessRoomType(hass, hass.areas.r2), "kitchen");
});

test("printer temperatures and humidity never enter automatic room readings, and hide excludes readings", () => {
  const hass = makeHass();
  for (const [id, platform, dc] of [["sensor.chamber", "bambu_lab", "temperature"], ["sensor.ams", "bambu_lab", "humidity"], ["sensor.desk", "mqtt", "temperature"]]) {
    hass.entities[id] = { area_id: "living_room", platform };
    hass.states[id] = { state: "0", attributes: { device_class: dc } };
  }
  const room = roomOf(hass, "living_room");
  const config = { rooms: { living_room: { hide: ["sensor.desk"] } } };
  for (const state of ["0", "55", "unavailable"]) {
    hass.states["sensor.chamber"].state = state;
    const { env } = W.wpRoomData(hass, room, config);
    assert.equal(env.temperature, 21.4);
    assert.equal(env.humidity, 48);
  }
  assert.equal(W.wpRoomData(hass, room).env.temperature, 10.7);
});

test("per-room readings replace detection independently and watch selected entities outside the area", () => {
  const hass = makeHass();
  hass.areas.office = { name: "Office", area_id: "office" };
  const rooms = { living_room: { temperature: "sensor.bathroom_temperature" }, office: { humidity: ["sensor.bathroom_humidity", "sensor.living_room_humidity", "sensor.living_room_humidity"] } };
  const config = { rooms };
  const living = roomOf(hass, "living_room", config);
  const office = roomOf(hass, "office", config);
  assert.equal(W.wpRoomData(hass, office, config).env.humidity, 61);
  assert.ok(W.wpWatched(hass, [living], config).has("sensor.bathroom_temperature"));
  assert.equal(W.wpRoomData(hass, living, config).env.temperature, 23.8);
  assert.equal(W.wpRoomData(hass, living, config).env.humidity, 48);
  hass.states["sensor.bathroom_temperature"].state = "unavailable";
  assert.equal(W.wpRoomData(hass, living, config).env.temperature, null);
  rooms.office.hide = ["sensor.bathroom_humidity"];
  assert.equal(W.wpRoomData(hass, office, config).env.humidity, 48);
});
