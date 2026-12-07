// ── Pictures: the device of a tile drawn as on its own ha-* card ─────────────
// Built into its own file, ha-wall-panel.pictures.js, loaded the first time a picture is wanted (kinds.js): the
// illustrations copied next to this file (wp-art-*.js) weigh more than the rest of the card, and a panel that never
// shows a hero or a popup never downloads them. They are drawn here into standalone SVG documents, shown as an
// <img>: their styles, ids and animations stay their own and never meet the card's, their CSS and SMIL animations run,
// no script does, and the small panels decode each picture once (it is rewritten only when its drawing changes).
// Shown in the hero and at the top of the controls popup; the tiles keep their icons (small screens, slow CPUs).

// A picture: { doc, kind: "device" | "scene", hang } — `device` stands on the floor (or hangs from the ceiling when
// `hang`), `scene` is a 200 × 80 picture of its own, drawn to the right edge.
const WP_SVG_NS = 'xmlns="http://www.w3.org/2000/svg"';
const wpViewBox = (svg) => svg.match(/viewBox="([^"]+)"/)?.[1] || "0 0 100 100";
// `svg`: one <svg> element (nested as it is) or bare drawing (`vb` then gives its frame). `cls` / `style` go on a group
// around it, where the copied styles expect their classes (.picture.running, .hero.sc-smoke…).
const wpSvgDoc = (svg, { vb, css = "", cls = "", style = "", still = false } = {}) => {
  const box = vb || wpViewBox(svg);
  const stop = still ? "*{animation:none!important;transition:none!important}" : "";
  const inner = cls || style ? `<g${cls ? ` class="${cls}"` : ""}${style ? ` style="${style}"` : ""}>${svg}</g>` : svg;
  return `<svg ${WP_SVG_NS} viewBox="${box}" preserveAspectRatio="xMidYMax meet"><style>${css}${stop}</style>${inner}</svg>`;
};

// Words the device is known by: its name, its device's model, manufacturer and names, its integration.
const wpDeviceText = (hass, id) => {
  const e = hass.entities?.[id];
  const dev = hass.devices?.[e?.device_id] || {};
  return [id, hass.states?.[id]?.attributes?.friendly_name, e?.platform, dev.manufacturer, dev.model, dev.name, dev.name_by_user].filter(Boolean).join(" ");
};

// Climate state colours (Home Assistant's own, as on the climate cards), the fallback of their variables.
const WP_HEAT = "#ff8100";
const WP_IDLE_ART = "#9e9e9e";
const wpPicture = (hass, t, { night = false, animate = true } = {}) => {
  const st = hass.states?.[t.id];
  if (!st || !wpAvailable(st)) return null;
  const a = st.attributes || {};
  const s = st.state;
  const text = wpDeviceText(hass, t.id);
  const still = !animate;
  const dev = hass.devices?.[hass.entities?.[t.id]?.device_id] || {};
  const platform = hass.entities?.[t.id]?.platform;
  try {
    switch (t.kind) {
      case "light": {
        const { lcKindOf, lcColorOf, lcDefs, lcFixture, LC_HANGING } = WP_ART_LIGHT;
        const ids = [t.id, ...(t.group || [])];
        const parts = ids.map((id) => {
          const x = hass.states?.[id];
          const on = x?.state === "on";
          return { on, color: on ? lcColorOf(x) : "#ffc46b", level: on && x.attributes?.brightness != null ? Math.max(0.15, x.attributes.brightness / 255) : 1 };
        });
        const kind = lcKindOf(`${a.friendly_name || ""} ${dev.name_by_user || dev.name || ""} ${dev.model || ""}`);
        const svg = `${lcDefs(parts, "w")}${lcFixture(kind, { parts, uid: "w", night, moving: animate && parts.some((p) => p.on), framed: true })}`;
        return { doc: wpSvgDoc(svg, { vb: "-6 -4 112 112", css: ".glow{opacity:calc(.25 + .75 * var(--lv, 1))}" }), kind: "device", hang: LC_HANGING.has(kind) };
      }
      case "lock": {
        const [family, finish] = WP_ART_LOCK.autoImage(hass, t.id);
        return { doc: wpSvgDoc(WP_ART_LOCK.lockSvg(s, family, finish), { still }), kind: "device" };
      }
      case "vacuum": {
        const { autoSvg, activityOf } = WP_ART_VACUUM;
        const robot = { kind: "robot", model: dev.model, name: dev.name_by_user || dev.name || a.friendly_name, rawName: dev.name, platform, manufacturer: dev.manufacturer, dock: {} };
        const svg = autoSvg(robot, activityOf(s, a.fan_speed, false));
        return svg ? { doc: wpSvgDoc(svg, { still }), kind: "device" } : null;
      }
      case "lawn_mower": {
        const brand = WP_ART_MOWER.PLATFORMS[platform] || "generic";
        const activity = { mowing: "mowing", docked: "docked", returning: "returning", error: "error" }[s] || null;
        return { doc: wpSvgDoc(WP_ART_MOWER.mowerSvg(brand, activity), { still }), kind: "device" };
      }
      case "climate": {
        const modes = a.hvac_modes || [];
        const target = a.temperature ?? a.target_temp_high;
        const display = target != null ? `${Math.round(target * 10) / 10}°` : "";
        // An air conditioner (it cools, dries or only blows): ha-climate-air-card's; else a heating device, ha-heating-card's.
        if (modes.some((m) => m === "cool" || m === "dry" || m === "fan_only")) {
          const { CA_ART, CA_ART_STYLES, caVariant, CA_MODE_COLORS } = WP_ART_AIR;
          const variant = caVariant(hass, "aircon", t.id);
          const sa = { state: s, mode: s, running: s !== "off", active: !["idle", "off", undefined].includes(a.hvac_action), swing: a.swing_mode, swingH: a.swing_horizontal_mode, display };
          return { doc: wpAirDoc(CA_ART, CA_ART_STYLES, "aircon", variant, sa, CA_MODE_COLORS[s] || WP_IDLE_ART, still), kind: "device" };
        }
        const { art, variantOf, STYLES } = WP_ART_HEATING;
        const lo = a.min_temp ?? 7;
        const hi = a.max_temp ?? 30;
        const level = target != null && hi > lo ? (target - lo) / (hi - lo) : 0;
        const running = s !== "off";
        const active = a.hvac_action ? ["heating", "preheating"].includes(a.hvac_action) : running;
        const cls = `picture${running ? " running" : ""}${active ? " active" : ""}`;
        return { doc: wpSvgDoc(art(variantOf(hass, t.id), { display, level }, "w"), { css: STYLES, cls, style: `--hc-color:${running ? WP_HEAT : WP_IDLE_ART}`, still }), kind: "device" };
      }
      case "fan":
      case "humidifier": {
        const { CA_ART, CA_ART_STYLES, caVariant, CA_FAN_COLOR } = WP_ART_AIR;
        const on = s === "on";
        if (t.kind === "humidifier") {
          const variant = caVariant(hass, "humidifier", t.id);
          const sa = { state: s, running: on, active: on && a.action !== "idle", display: a.humidity != null ? `${a.humidity}%` : "" };
          return { doc: wpAirDoc(CA_ART, CA_ART_STYLES, "humidifier", variant, sa, CA_FAN_COLOR, still), kind: "device" };
        }
        const purifier = /purif|air.?cleaner|air.?filter|epurateur|luftreiniger|purificador|purificatore|luchtreiniger/i.test(text);
        const kind = purifier ? "purifier" : "fan";
        const sa = { state: s, running: on, pct: a.percentage, osc: !!a.oscillating, natural: /natur/i.test(a.preset_mode || ""), display: "" };
        return { doc: wpAirDoc(CA_ART, CA_ART_STYLES, kind, caVariant(hass, kind, t.id), sa, CA_FAN_COLOR, still), kind: "device" };
      }
      case "water_heater": {
        const { whScene } = WP_ART_WATER_HEATER;
        const mode = String(a.operation_mode || s).toLowerCase();
        const state = s === "off" ? "off" : /boost|turbo|high_demand/.test(mode) ? "boost" : /away|vacation|holiday|eco/.test(mode) && /away|vacation|holiday/.test(mode) ? "away" : "ready";
        const temp = a.current_temperature != null ? `${Math.round(a.current_temperature)}°` : "";
        const svg = whScene({ state, dark: night, uid: "w", share: null, temp, night, animate, bare: { cx: 150 }, heatPump: /heat.?pump|thermodynam|pac\b/i.test(text) });
        return { doc: wpSvgDoc(svg, { vb: "110 0 80 80" }), kind: "device" };
      }
      case "appliance": {
        const { HC_ART, STYLES } = WP_ART_APPLIANCE;
        const kind = wpApplianceKind(text);
        const running = /^(run|running|on|active|wash|rinse|spin|dry|drying|cooking|heating|brewing|program|delayed)/i.test(s) && !/(off|inactive|ready|idle|finished|standby)/i.test(s);
        const art = HC_ART[kind] || HC_ART.washer;
        return { doc: wpSvgDoc(art, { css: STYLES, cls: `picture st-${running ? "run" : "ready"}${running ? " running" : ""}`, style: `--hc-color:${running ? "#2f80ed" : WP_IDLE_ART}`, still }), kind: "device" };
      }
      case "plug":
      case "pump": {
        if (t.kind === "pump" || WP_PUMP_RE.test(text)) {
          const on = s === "on";
          const svg = WP_ART_PUMP.wpScene({ kind: wpPumpKind(text), on, moving: animate && on, share: null, night });
          return { doc: wpSvgDoc(svg, { vb: "0 0 200 80" }), kind: "scene" };
        }
        const { pdKindOf, pdModelOf, pdDevice, PD_ACCENTS } = WP_ART_POWER;
        const kind = pdKindOf(text);
        if (kind === "plug" || kind === "multiplug") return null;
        const on = s === "on" && (t.power == null || t.power >= 3);
        const state = on ? (kind === "fridge" || kind === "freezer" ? "cooling" : kind === "radiator" || kind === "water_heater" ? "heating" : "running") : s === "on" ? "standby" : "idle";
        const accent = PD_ACCENTS[state];
        const defs = `<defs><radialGradient id="hw"><stop offset="0" stop-color="${accent}" stop-opacity=".3"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient><radialGradient id="gw" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="#ffd27a"/><stop offset=".6" stop-color="#ff9a3c"/><stop offset="1" stop-color="#c2410c"/></radialGradient><linearGradient id="sw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b8def"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs>`;
        const halo = on ? '<ellipse cx="140" cy="46" rx="44" ry="36" fill="url(#hw)"/>' : "";
        const body = pdDevice(kind, { on, standby: state === "standby", moving: animate && on, uid: "w", night, accent, model: pdModelOf(kind, null, text), clock: wpTime("en", new Date(), "24") });
        return { doc: wpSvgDoc(`${defs}${halo}${body}`, { vb: "96 0 88 82" }), kind: "device" };
      }
      case "contact": {
        const dc = a.device_class;
        const type = dc === "window" ? "window" : dc === "garage_door" ? "garage" : "entry";
        const svg = WP_ART_OPENING.openingSvg(type, s === "on" ? "open" : "closed", { crop: true });
        return { doc: wpSvgDoc(svg, { css: WP_ART_OPENING.SCENE_STYLE, cls: night ? "night" : "", still }), kind: "device" };
      }
      case "cover": {
        const scene = WP_COVER_SCENE[a.device_class] || "shutter";
        const pos = a.current_position ?? (s === "closed" ? 0 : 100);
        return { doc: wpSvgDoc(coverSvg(scene), { css: SCENE_STYLE, cls: night ? "night" : "", style: `--p:${pos};--t:${a.current_tilt_position ?? 0}`, still }), kind: "device" };
      }
      case "leak":
      case "safety": {
        const on = s === "on";
        const dc = a.device_class;
        const sc = t.kind === "leak" ? "leak" : dc === "carbon_monoxide" ? "co" : dc === "gas" ? "gas" : "smoke";
        const kinds = [sc];
        const svg = WP_ART_SAFETY.scSceneSvg(on ? sc : "ok", "w", kinds);
        return { doc: wpSvgDoc(svg, { css: WP_ART_SAFETY.SC_SCENE_STYLE, cls: `hero sc-${on ? sc : "ok"}${night ? " night" : ""}`, still }), kind: "scene" };
      }
      case "ev_charger": {
        const { evScene, evStateOf } = WP_ART_EV;
        const state = evStateOf(s) || (s === "on" ? "charging" : "idle");
        return { doc: wpSvgDoc(evScene({ state, dark: night, night, backdrop: false, uid: "w", label: "", animate, vehicle: "sedan" }), { vb: "0 8 200 72" }), kind: "device" };
      }
      case "mailbox": {
        const up = s === "on";
        const svg = `<rect x="61" y="88" width="14" height="62" fill="${night ? "#4a3a30" : "#8a5a3b"}"/>${WP_ART_MAILBOX.mbBox({ x: 14, y: 30, s: 2.14, night, up, animate, letters: up })}`;
        return { doc: wpSvgDoc(svg, { vb: "0 0 170 150" }), kind: "device" };
      }
      case "printer": {
        const { HP_ART, HP_ART_DEFS, hpPictureFor, printerSvg, STYLES_3D } = WP_ART_PRINTER;
        const busy = /print|prepar|heat|busy|processing|warming/i.test(s) && !/idle|ready|finish|complete/i.test(s);
        if (WP_PRINTER_3D.has(platform) || /3d|octoprint|klipper|bambu|prusa|creality/i.test(text)) {
          const phase = busy ? "printing" : /pause/i.test(s) ? "paused" : /finish|complete/i.test(s) ? "finished" : "idle";
          const vars = night
            ? "--pc-frame:#3b4149;--pc-frame-edge:#4c535d;--pc-glass:#15191e;--pc-metal:#7d8793;--pc-metal-light:#b9bfc7"
            : "--pc-frame:#e6e9ee;--pc-frame-edge:#c9ced6;--pc-glass:#2a3038;--pc-metal:#8b95a1;--pc-metal-light:#c7ccd3";
          const svg = printerSvg(phase, a.progress ?? 50, "#00ae42");
          return { doc: wpSvgDoc(svg, { css: STYLES_3D, cls: `anim-${phase} ph-${phase}`, style: `${vars};--pc-accent:#00ae42;--pc-ok:#43a047`, still }), kind: "device" };
        }
        const pic = hpPictureFor(dev, platform === "hp" ? "hp" : null);
        const css = `.screen{fill:${busy ? "#2f80ed" : "#2e9d5a"};opacity:.85}${busy ? ".screen{animation:g 1.6s ease-in-out infinite}@keyframes g{50%{opacity:.35}}" : ""}`;
        return { doc: wpSvgDoc(`${HP_ART_DEFS}${HP_ART[pic] || HP_ART.generic}`, { vb: "0 0 160 120", css, still }), kind: "device" };
      }
      default:
        return null;
    }
  } catch (err) {
    console.warn("wall-panel-card: picture", t.id, err);
    return null;
  }
};

// A picture of ha-climate-air-card: its frame classes and variables on the group around it, its styles inside.
const wpAirDoc = (CA_ART, CA_ART_STYLES, kind, variant, s, color, still) => {
  const art = CA_ART[kind];
  const r = art.render(variant, s);
  const cls = ["picture", `k-${kind}`, `st-${s.state || (s.running ? "on" : "off")}`, s.running ? "running" : "", ...(r.cls || [])].filter(Boolean).join(" ");
  return wpSvgDoc(r.svg, { css: CA_ART_STYLES + (art.styles || ""), cls, style: `--ca-color:${color};${r.style || ""}`, still });
};
