// ── Fans, purifiers, air conditioners and humidifiers (ha-climate-air-card) ──
// Copied from ha-climate-air-card src/shared/colors.js, src/shared/illustrations.js, src/shared/plug-ir.js (styles) and the illustrations of src/climate-air-{fan,purifier,aircon,humidifier}-card.js — the repos stay independent: keep it in step by hand, never import across repos.
// Wrapped in its own scope, so its names never meet the card's. Left out of the duplication check: copies, by design.
/* jscpd:ignore-start */
const WP_ART_AIR = (() => {
const caDeviceOf = (hass, id) => hass?.entities?.[id]?.device_id;
const caEsc = rcEsc;

// ── Colors ───────────────────────────────────────────────────────────────────
const CA_IDLE = "var(--disabled-text-color, #9e9e9e)";
const CA_FAN_COLOR = "var(--state-fan-on-color, var(--info-color, #039be5))";
const CA_MODE_COLORS = {
  cool: "var(--state-climate-cool-color, #2b9af3)",
  heat: "var(--state-climate-heat-color, #ff8100)",
  heat_cool: "var(--state-climate-heat-cool-color, #008000)",
  auto: "var(--state-climate-auto-color, #008000)",
  dry: "var(--state-climate-dry-color, #efbd07)",
  fan_only: "var(--state-climate-fan_only-color, #8a8a8a)",
};
const CA_MODE_ICONS = {
  off: "mdi:power",
  cool: "mdi:snowflake",
  heat: "mdi:fire",
  heat_cool: "mdi:sun-snowflake-variant",
  auto: "mdi:thermostat-auto",
  dry: "mdi:water-percent",
  fan_only: "mdi:fan",
};

// Air quality from PM2.5 (µg/m³), or from an air quality index: HomeKit's 1–5 scale, or a US AQI above 5.
const CA_AQ = [
  { key: "good", color: "var(--success-color, #43a047)" },
  { key: "moderate", color: "#f9a825" },
  { key: "unhealthy", color: "#fb8c00" },
  { key: "bad", color: "var(--error-color, #db4437)" },
];
// An air quality level given as a word (SwitchBot's `aqi_quality_level` enum: excellent, good, moderate, unhealthy).
const CA_AQ_LEVELS = { excellent: 0, good: 0, moderate: 1, unhealthy: 2, very_unhealthy: 3, hazardous: 3, poor: 2, bad: 3 };
function caAirQuality(pm25, aqi, level) {
  let i = null;
  if (pm25 != null) i = pm25 <= 12 ? 0 : pm25 <= 35 ? 1 : pm25 <= 55 ? 2 : 3;
  else if (aqi != null) {
    if (aqi <= 5) i = aqi <= 2 ? 0 : aqi === 3 ? 1 : aqi === 4 ? 2 : 3;
    else i = aqi <= 50 ? 0 : aqi <= 100 ? 1 : aqi <= 150 ? 2 : 3;
  } else if (level != null) {
    const word = String(level).toLowerCase();
    if (Object.hasOwn(CA_AQ_LEVELS, word)) i = CA_AQ_LEVELS[word];
  }
  return i == null ? null : CA_AQ[i];
}

// Icon of a fan or purifier preset, from its name.
const CA_PRESET_ICON = (p) => {
  const s = String(p).toLowerCase();
  if (/auto/.test(s)) return "mdi:fan-auto";
  if (/sleep|night|silent|nuit|quiet/.test(s)) return "mdi:power-sleep";
  if (/fav/.test(s)) return "mdi:heart-outline";
  if (/manual|manuel/.test(s)) return "mdi:hand-back-right-outline";
  if (/turbo|boost|max/.test(s)) return "mdi:fan-plus";
  if (/natur/.test(s)) return "mdi:leaf";
  if (/straight|direct|standard|normal/.test(s)) return "mdi:weather-windy";
  // SwitchBot's purifier and fan presets: pet, baby, and the three speed levels.
  if (/pet|animal|tier/.test(s)) return "mdi:paw";
  if (/baby|b[ée]b[ée]/.test(s)) return "mdi:baby-face-outline";
  const level = s.match(/^level_?([123])$/);
  if (level) return `mdi:fan-speed-${level[1]}`;
  return null;
};

// Seconds per turn of the blades: slow at the lowest speed, fast at full speed.
const caSpin = (pct) => (1.8 - 1.5 * Math.max(0, Math.min(100, pct ?? 50)) / 100).toFixed(2);

// ── Illustrations ────────────────────────────────────────────────────────────
// Each card file registers the illustration of its kind of device, shared with the overview tiles:
//   CA_ART[kind] = { variants, guess(text), render(variant, s) → { svg, cls, style }, styles }
// `s` is the device's state as the illustration needs it: running, pct, color, osc, natural, mode, active, swing, display.

const CA_ART = {};

// The text an illustration variant is guessed from: the device model, manufacturer and names. The manufacturer is
// included so a device named in another language (a Rituals Perfume Genie whose model and name are localised, say)
// is still recognised from its brand.
function caVariantText(hass, id) {
  const dev = hass.devices?.[caDeviceOf(hass, id)];
  const a = hass.states[id]?.attributes || {};
  return [dev?.model, dev?.manufacturer, dev?.name, dev?.name_by_user, id, a.friendly_name, a.device_class].filter(Boolean).join(" ");
}

// The variant of `kind` to draw for `id`: the one asked for (`illustration`), or the one guessed from the device — from
// all it is called (`text`), and from its model alone (`model`) where a word of the device name could mislead.
function caVariant(hass, kind, id, illustration) {
  const art = CA_ART[kind];
  if (!art?.variants) return undefined;
  if (illustration && illustration !== "auto" && art.variants.includes(illustration)) return illustration;
  return art.guess(caVariantText(hass, id), hass.devices?.[caDeviceOf(hass, id)]?.model || "");
}

// The illustration in its frame: animated while `s.running`. `uid` makes the SVG ids unique when several
// illustrations share a shadow root (the overview tiles): gradients would otherwise all take the first one's colours.
function caPicture(kind, variant, s, uid = "") {
  const art = CA_ART[kind];
  if (!art) return "";
  const r = art.render(variant, s);
  let svg = r.svg;
  if (uid) svg = svg.replace(/(id="|url\(#)(ca-[a-z0-9]+)/g, `$1$2-${uid}`);
  const cls = ["picture", `k-${kind}`, `st-${s.state || (s.running ? "on" : "off")}`, s.running ? "running" : "", ...(r.cls || [])];
  return `<div class="${cls.filter(Boolean).join(" ")}"${r.style ? ` style="${r.style}"` : ""}>${svg}</div>`;
}

const CA_ART_STYLES = `
  .picture { position: relative; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
  .picture svg { width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 3px 6px rgba(0,0,0,.18)); }
  @keyframes ca-spin { to { transform: rotate(360deg); } }
  @keyframes ca-blink { 0%, 100% { opacity: 1; } 50% { opacity: .3; } }
  @keyframes ca-breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(.9); } }
  @keyframes ca-rise { 0% { opacity: 0; transform: translateY(4px); } 30% { opacity: .9; } 100% { opacity: 0; transform: translateY(-16px); } }
  @keyframes ca-fall { 0% { opacity: 0; transform: translateY(-4px); } 25% { opacity: .9; } 100% { opacity: 0; transform: translateY(22px); } }
  @media (prefers-reduced-motion: reduce) { .picture, .picture * { animation: none !important; } }
`;

const CA_PLUG_IR_STYLES = `
  .b-plate { fill: #f7f3ec; stroke: #e0d6c6; stroke-width: .6; } .night .b-plate { fill: #3a342e; stroke: #4c443c; }
  .b-plug { fill: #ffffff; stroke: #c9ced4; stroke-width: .7; } .night .b-plug { fill: #d5dade; stroke: #8b939b; }
  .b-pled { fill: #9aa5b1; transition: fill .3s; } .plug-on .b-pled { fill: #34c759; }
  .b-pglow { fill: #34c759; opacity: 0; transition: opacity .3s; } .plug-on .b-pglow { opacity: .35; }
  .b-cord { fill: none; stroke: #9aa5b1; stroke-width: 1.1; stroke-linecap: round; } .night .b-cord { stroke: #6b7580; }
  .b-shelf { fill: #c99a6b; } .night .b-shelf { fill: #5a4636; }
  .b-puck { fill: #f4f6f8; stroke: #c3cad2; stroke-width: .5; } .night .b-puck { fill: #cfd5db; }
  .b-dome { fill: #2c333b; } .b-irled { fill: #5b6672; }
  .irw path { fill: none; stroke: #ff6b63; stroke-width: 1.1; stroke-linecap: round; opacity: 0; }
  .b-ir.tx-a .b-irled { animation: ca-irled-a 1.2s ease-out 1 both; }
  .b-ir.tx-b .b-irled { animation: ca-irled-b 1.2s ease-out 1 both; }
  .b-ir.tx-a .irw path { animation: ca-ir-a 1.2s ease-out 1 both; }
  .b-ir.tx-b .irw path { animation: ca-ir-b 1.2s ease-out 1 both; }
  .b-ir.tx .irw path:nth-child(2) { animation-delay: .12s; } .b-ir.tx .irw path:nth-child(3) { animation-delay: .24s; }
  @keyframes ca-ir-a { 0% { opacity: 0; transform: translateX(0); } 30% { opacity: .95; } 100% { opacity: 0; transform: translateX(4px); } }
  @keyframes ca-ir-b { 0% { opacity: 0; transform: translateX(0); } 30% { opacity: .95; } 100% { opacity: 0; transform: translateX(4px); } }
  @keyframes ca-irled-a { 0%, 55% { fill: #ff5a52; } 100% { fill: #5b6672; } }
  @keyframes ca-irled-b { 0%, 55% { fill: #ff5a52; } 100% { fill: #5b6672; } }
`;

/*
 * climate-air-fan-card and its mini card: a fan (a fan entity) with its speed, oscillation, presets and options; or a
 * fan on a smart plug (its `entity` the plug's switch), read from the plug's power and driven over infrared (`ir:`).
 */

const CA_FAN_SPOKES = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6;
  const p = (r) => `${(40 + r * Math.cos(a)).toFixed(2)} ${(32 + r * Math.sin(a)).toFixed(2)}`;
  return `M${p(7)}L${p(25.5)}`;
}).join("");

// Front view of a standing fan: the blades turn faster with the speed, the head swings while oscillating and the
// breeze lines pulse (in gusts in a natural wind preset).
const CA_FAN_ART =
  '<svg viewBox="0 0 80 94" aria-hidden="true"><defs>' +
  '<linearGradient id="ca-fp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfd5dc"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#c3cad2"/></linearGradient>' +
  '<linearGradient id="ca-fb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3f2fd"/><stop offset="1" stop-color="#90c4ee"/></linearGradient>' +
  '<radialGradient id="ca-ff" cx=".5" cy=".5" r=".5"><stop offset="0" class="c-stop" stop-opacity=".5"/><stop offset="1" class="c-stop" stop-opacity="0"/></radialGradient></defs>' +
  '<ellipse class="floor" cx="40" cy="90" rx="24" ry="3.5" fill="url(#ca-ff)"/>' +
  '<ellipse cx="40" cy="87" rx="17" ry="4.2" fill="url(#ca-fp)" stroke="#aab3bd" stroke-width="1"/>' +
  '<rect x="37.5" y="54" width="5" height="33" rx="2" fill="url(#ca-fp)" stroke="#aab3bd" stroke-width=".8"/>' +
  '<g class="head">' +
  '<g class="wind"><path d="M7 22q-4 4 0 8"/><path d="M4 32q-4 4 0 8" /><path d="M7 42q-4 4 0 8"/>' +
  '<path d="M73 22q4 4 0 8"/><path d="M76 32q4 4 0 8"/><path d="M73 42q4 4 0 8"/></g>' +
  '<rect x="35" y="52" width="10" height="6" rx="2.5" fill="#c3cad2"/>' +
  '<circle cx="40" cy="32" r="26" fill="#eef2f6" fill-opacity=".35" stroke="#aab3bd" stroke-width="1.6"/>' +
  '<g class="blades" fill="url(#ca-fb)">' +
  [0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a} 40 32)" d="M40 32C43 22 50 13 57 16C61 22 52 30 40 32Z"/>`).join("") +
  "</g>" +
  `<path d="${CA_FAN_SPOKES}" stroke="#aab3bd" stroke-opacity=".7" stroke-width=".6" fill="none"/>` +
  '<circle cx="40" cy="32" r="18" fill="none" stroke="#aab3bd" stroke-opacity=".55" stroke-width=".6"/>' +
  '<circle cx="40" cy="32" r="5.5" fill="#f4f6f8" stroke="#aab3bd" stroke-width="1"/><circle class="led" cx="40" cy="32" r="1.8"/>' +
  "</g></svg>";

// A circulator fan (SwitchBot Circulator Fan, Battery Circulator Fan…): a compact round head with a deep grille of
// concentric rings, held by a yoke on a short stem and a round base. The blades turn behind the grille with the speed,
// the head swings while oscillating and the breeze pulses, like the standing fan (same centre, same classes).
// `standing`: the Standing Circulator Fan — a smaller head on a tall telescopic pole.
const caCirculatorArt = (standing) => {
  // Head radius, and the blades / rings scaled to it around the centre (40, 32) the animations turn on.
  const r = standing ? 17 : 25;
  const k = r / 25;
  const yoke = r + 3;
  const scale = k === 1 ? "" : ` translate(40 32) scale(${k}) translate(-40 -32)`;
  const blade = (a) => `<path transform="rotate(${a} 40 32)${scale}" d="M40 32C42.5 24 48 17 54 19.5C57 24.5 50 30.5 40 32Z"/>`;
  const rings = [8, 13, 18, 23].map((ring) => `<circle cx="40" cy="32" r="${ring * k}"/>`).join("");
  const neck = 32 + yoke;
  const stem = standing
    ? // The telescopic pole: two tubes, the thinner one out of the thicker, and its collar.
      `<rect x="38" y="${neck}" width="4" height="${70 - neck}" rx="1.6" fill="url(#ca-fp)" stroke="#aab3bd" stroke-width=".7"/>` +
      '<rect x="36.6" y="68" width="6.8" height="17" rx="2.4" fill="url(#ca-fp)" stroke="#aab3bd" stroke-width=".8"/>' +
      '<rect x="36" y="67" width="8" height="3" rx="1.2" fill="#c3cad2"/>'
    : '<rect x="37" y="62" width="6" height="23" rx="2.5" fill="url(#ca-fp)" stroke="#aab3bd" stroke-width=".8"/>';
  return (
    '<svg viewBox="0 0 80 94" aria-hidden="true"><defs>' +
    '<linearGradient id="ca-fp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfd5dc"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#c3cad2"/></linearGradient>' +
    '<linearGradient id="ca-fb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3f2fd"/><stop offset="1" stop-color="#90c4ee"/></linearGradient>' +
    '<radialGradient id="ca-ff" cx=".5" cy=".5" r=".5"><stop offset="0" class="c-stop" stop-opacity=".5"/><stop offset="1" class="c-stop" stop-opacity="0"/></radialGradient></defs>' +
    '<ellipse class="floor" cx="40" cy="90" rx="24" ry="3.5" fill="url(#ca-ff)"/>' +
    '<path d="M22 87.5A18 4.5 0 0 0 58 87.5V84.5H22Z" fill="#c3cad2"/>' +
    '<ellipse cx="40" cy="84.5" rx="18" ry="4.5" fill="url(#ca-fp)" stroke="#aab3bd" stroke-width="1"/>' +
    stem +
    '<circle class="led" cx="40" cy="80" r="1.3"/>' +
    '<g class="head">' +
    '<g class="wind"><path d="M7 22q-4 4 0 8"/><path d="M4 32q-4 4 0 8" /><path d="M7 42q-4 4 0 8"/>' +
    '<path d="M73 22q4 4 0 8"/><path d="M76 32q4 4 0 8"/><path d="M73 42q4 4 0 8"/></g>' +
    `<path d="M${40 - yoke} 32A${yoke} ${yoke} 0 0 0 ${40 + yoke} 32" fill="none" stroke="url(#ca-fp)" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M${40 - yoke} 32A${yoke} ${yoke} 0 0 0 ${40 + yoke} 32" fill="none" stroke="#aab3bd" stroke-width=".7"/>` +
    `<rect x="36" y="${neck - 2}" width="8" height="6" rx="2" fill="#c3cad2"/>` +
    `<circle cx="40" cy="32" r="${r}" fill="#f4f6f8" stroke="#aab3bd" stroke-width="1.6"/>` +
    `<circle cx="40" cy="32" r="${r - 1.5}" fill="#e3e8ee"/>` +
    `<g class="blades" fill="url(#ca-fb)">${[0, 72, 144, 216, 288].map(blade).join("")}</g>` +
    `<g fill="none" stroke="#9aa5b1" stroke-opacity=".75" stroke-width=".7">${rings}</g>` +
    `<circle cx="40" cy="32" r="${r}" fill="none" stroke="#aab3bd" stroke-width="2.2"/>` +
    `<circle cx="40" cy="32" r="${4.6 * Math.max(k, 0.8)}" fill="#f4f6f8" stroke="#aab3bd" stroke-width="1"/>` +
    "</g></svg>"
  );
};
const CA_CIRCULATOR_ART = caCirculatorArt(false);
const CA_STANDING_CIRCULATOR_ART = caCirculatorArt(true);

// A ceiling fan seen from the room: its canopy and downrod, four wooden blades in perspective that turn with the speed
// (the other way when reversed), and its light under the motor, glowing while it is on.
const CA_CEILING_FAN_ART =
  '<svg viewBox="0 0 100 68" aria-hidden="true"><defs>' +
  '<linearGradient id="ca-cw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c0956b"/><stop offset="1" stop-color="#7f5539"/></linearGradient>' +
  '<linearGradient id="ca-cm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9c1ca"/><stop offset=".45" stop-color="#f4f6f8"/><stop offset="1" stop-color="#a9b2bc"/></linearGradient>' +
  '<radialGradient id="ca-cl" cx=".5" cy=".1" r=".9"><stop offset="0" stop-color="#ffe8a3" stop-opacity=".8"/><stop offset="1" stop-color="#ffe8a3" stop-opacity="0"/></radialGradient></defs>' +
  '<path class="glow" d="M43 46L18 68H82L57 46Z" fill="url(#ca-cl)"/>' +
  '<rect x="40" y="0" width="20" height="3.4" rx="1.4" fill="url(#ca-cm)" stroke="#aab3bd" stroke-width=".5"/>' +
  '<rect x="48.3" y="3" width="3.4" height="21" fill="url(#ca-cm)" stroke="#aab3bd" stroke-width=".4"/>' +
  '<rect x="46" y="22.5" width="8" height="3" rx="1.2" fill="#aab3bd"/>' +
  '<g transform="translate(50 32) scale(1 .3)"><g class="blades">' +
  [45, 135, 225, 315]
    .map((a) => `<path transform="rotate(${a})" d="M9 -6C20 -13 38 -15 47 -11C51 -5 51 5 47 11C38 15 20 13 9 6Z" fill="url(#ca-cw)" stroke="#5d4037" stroke-width="1.1"/>`)
    .join("") +
  "</g></g>" +
  '<rect x="35" y="24.5" width="30" height="15" rx="7.5" fill="url(#ca-cm)" stroke="#9aa5b1" stroke-width=".7"/>' +
  '<rect x="38" y="26.4" width="24" height="3" rx="1.5" fill="#fff" opacity=".75"/>' +
  '<path d="M35.8 35.4h28.4" stroke="#9aa5b1" stroke-width=".6"/>' +
  '<path class="lamp" d="M41 39.5h18l-2.8 6.6a6 6 0 0 1-12.4 0Z" stroke="#ced4da" stroke-width=".7"/>' +
  '<circle class="led" cx="50" cy="31" r="1"/>' +
  "</svg>";

// A tower fan (Midea's and others'): a tall column on a round foot, the air out of its front slot where the cross-flow
// drum turns (its bars scroll faster with the speed), the breeze on either side; the column swings while oscillating.
const CA_TOWER_FAN_ART =
  '<svg viewBox="0 0 80 94" aria-hidden="true"><defs>' +
  '<linearGradient id="ca-fp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfd5dc"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#c3cad2"/></linearGradient>' +
  '<radialGradient id="ca-ff" cx=".5" cy=".5" r=".5"><stop offset="0" class="c-stop" stop-opacity=".5"/><stop offset="1" class="c-stop" stop-opacity="0"/></radialGradient>' +
  '<clipPath id="ca-ts"><rect x="35" y="21" width="10" height="55" rx="3"/></clipPath></defs>' +
  '<ellipse class="floor" cx="40" cy="90" rx="22" ry="3.5" fill="url(#ca-ff)"/>' +
  '<path d="M25 87.5A15 4 0 0 0 55 87.5V85H25Z" fill="#c3cad2"/>' +
  '<ellipse cx="40" cy="85" rx="15" ry="4" fill="url(#ca-fp)" stroke="#aab3bd" stroke-width="1"/>' +
  '<g class="head">' +
  '<g class="wind"><path d="M27 28q-4 4 0 8"/><path d="M24 44q-4 4 0 8"/><path d="M27 60q-4 4 0 8"/>' +
  '<path d="M53 28q4 4 0 8"/><path d="M56 44q4 4 0 8"/><path d="M53 60q4 4 0 8"/></g>' +
  '<rect x="30" y="7" width="20" height="78" rx="9" fill="url(#ca-fp)" stroke="#aab3bd" stroke-width="1.2"/>' +
  '<rect x="33.5" y="10.5" width="13" height="7" rx="3" fill="#3a434e"/><circle class="led" cx="40" cy="14" r="1.4"/>' +
  '<rect x="35" y="21" width="10" height="55" rx="3" fill="#3a434e"/>' +
  `<g clip-path="url(#ca-ts)"><g class="drum" fill="#8b96a3">${Array.from({ length: 21 }, (_, i) => `<rect x="35.5" y="${18 + i * 3}" width="9" height="1.3" rx=".6"/>`).join("")}</g></g>` +
  '<path d="M37.5 21V76M40 21V76M42.5 21V76" stroke="#c3cad2" stroke-width=".55" opacity=".8"/>' +
  '<rect x="35" y="21" width="10" height="55" rx="3" fill="none" stroke="#aab3bd" stroke-width=".8"/>' +
  "</g></svg>";

// A ceiling fan says so in its name or model, or comes from a ceiling fan maker (Hunter, Big Ass Fans, Lucci Air,
// Minka, Casablanca, Fanimation, Westinghouse, Bond / Olibra, Modern Forms); anything else is the standing fan.
const CA_CEILING_FAN_RE =
  /(ceiling|plafond|plafonnier|decken|techo|soffitto|plafon|sufit|teto|tavan|потол|стел|stropn|griesti|οροφ|\bhunter\b|big ?ass|haiku|\bbaf\b|lucci|\bminka|casablanca|fanimation|westinghouse|\bbond\b|olibra|modern ?forms)/i;

// A circulator says so in its name or model (SwitchBot Circulator Fan, Battery Circulator Fan, Vornado…).
// The device, not « circulation »: circulator, Zirkulator, circolatore, circulateur, circulador.
const CA_CIRCULATOR_RE = /(circulator|zirkulator|circolatore|circulateur|circulador|vornado)/i;
// A circulator on a pole: SwitchBot's Standing Circulator Fan (« Standing Fan » for its integrations), or a name with
// both words.
const CA_STANDING_CIRCULATOR_RE = /(switch\s?bot|wonderlabs).*standing fan|standing fan.*(switch\s?bot|wonderlabs)|standing circulator|circulator.*(floor|pole|stand)/i;

// A tower fan says so: tower, colonne, Turm / Säule, torre, toren, kolumna…
const CA_TOWER_FAN_RE = /(tower|colonne|turmventilator|s[äa]ulenventilator|\btorre\b|torenventilator|kolumnow|wie[żz]ow|sloupov)/i;

CA_ART.fan = {
  variants: ["fan", "ceiling", "circulator", "circulator_standing", "tower_fan"],
  guess: (text) =>
    CA_CEILING_FAN_RE.test(text)
      ? "ceiling"
      : CA_STANDING_CIRCULATOR_RE.test(text)
        ? "circulator_standing"
        : CA_CIRCULATOR_RE.test(text)
          ? "circulator"
          : CA_TOWER_FAN_RE.test(text)
            ? "tower_fan"
            : "fan",
  render: (variant, s) => ({
    svg:
      variant === "ceiling"
        ? CA_CEILING_FAN_ART
        : variant === "circulator"
          ? CA_CIRCULATOR_ART
          : variant === "circulator_standing"
            ? CA_STANDING_CIRCULATOR_ART
            : variant === "tower_fan"
              ? CA_TOWER_FAN_ART
              : CA_FAN_ART,
    cls: [
      variant === "ceiling" ? "ceiling" : variant === "tower_fan" ? "tower" : "",
      s.running && s.osc ? "osc" : "",
      s.running && s.natural ? "natural" : "",
      s.running && s.reverse ? "reverse" : "",
      s.lit ? "lit" : "",
    ],
    style: `--ca-spin:${caSpin(s.pct)}s`,
  }),
  styles: `
    .k-fan.ceiling .blades { stroke: none; transform-box: fill-box; transform-origin: center; }
    .k-fan.ceiling .lamp { fill: #f1f3f5; transition: fill .4s; }
    .k-fan.ceiling .glow { opacity: 0; transition: opacity .6s; }
    .k-fan.ceiling.lit .lamp { fill: #fff3bf; }
    .k-fan.ceiling.lit .glow { opacity: 1; }
    .k-fan.running.reverse .blades { animation-direction: reverse; }
    .k-fan.tower .drum { transform-box: view-box; }
    .k-fan.tower .head { transform-origin: 40px 46px; }
    .k-fan.running.tower .drum { animation: ca-drum calc(var(--ca-spin, 1s) / 2) linear infinite; }
    @keyframes ca-drum { from { transform: translateY(0); } to { transform: translateY(3px); } }
    .k-fan .blades { stroke: #7fb2dd; stroke-width: .5; transform-box: view-box; transform-origin: 40px 32px; }
    .k-fan .head { transform-box: view-box; transform-origin: 40px 32px; }
    .k-fan .wind { fill: none; stroke: var(--ca-color); stroke-width: 1.6; stroke-linecap: round; }
    .k-fan .wind path { opacity: 0; transform-box: fill-box; transform-origin: center; }
    .k-fan .led { fill: #9aa5b1; }
    .k-fan .c-stop { stop-color: var(--ca-color); }
    .k-fan .floor { opacity: 0; transition: opacity .6s; }
    .k-fan.running .floor { opacity: 1; }
    .k-fan.running .led { fill: var(--ca-color); }
    .k-fan.running .blades { animation: ca-spin var(--ca-spin, 1s) linear infinite; }
    .k-fan.running .wind path { animation: ca-breeze 1.8s ease-out infinite; }
    .k-fan.running .wind path:nth-child(3n+2) { animation-delay: .6s; }
    .k-fan.running .wind path:nth-child(3n) { animation-delay: 1.2s; }
    .k-fan.running.natural .wind path { animation: ca-gust 3.6s ease-in-out infinite; }
    .k-fan.running.osc .head { animation: ca-osc 7s ease-in-out infinite; }
    @keyframes ca-breeze { 0% { opacity: 0; transform: scale(.6); } 35% { opacity: .9; } 100% { opacity: 0; transform: scale(1.25); } }
    @keyframes ca-gust { 0%, 100% { opacity: 0; } 20% { opacity: .9; } 45% { opacity: .15; } 60% { opacity: .7; } 80% { opacity: 0; } }
    @keyframes ca-osc { 0%, 100% { transform: translateX(0) scaleX(1); } 25% { transform: translateX(-3px) scaleX(.84); }
                        50% { transform: translateX(0) scaleX(1); } 75% { transform: translateX(3px) scaleX(.84); } }
    ${CA_PLUG_IR_STYLES}
  `,
};

/*
 * climate-air-purifier-card and its mini card: an air purifier (a fan entity) with its air quality, filter and options.
 */

// Illustrations, front view: the top fan turns (faster with the speed), clean air rises, dust is drawn into the intake,
// the ring on the front and the floor light take the air quality color. Three shapes: a tower, a round cylinder and a
// square box; `illustration: auto` picks one from the device model and name.
const CA_PURIFIER_COMMON =
  '<defs><linearGradient id="ca-pb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#dfe4ea"/><stop offset=".45" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd5dc"/></linearGradient>' +
  '<linearGradient id="ca-pc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c3cad3"/><stop offset=".38" stop-color="#ffffff"/><stop offset=".7" stop-color="#eef1f4"/><stop offset="1" stop-color="#b6bfc9"/></linearGradient>' +
  '<radialGradient id="ca-pt" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#55606d"/><stop offset="1" stop-color="#1f262e"/></radialGradient>' +
  '<radialGradient id="ca-pf" cx=".5" cy=".5" r=".5"><stop offset="0" class="aq-stop" stop-opacity=".55"/><stop offset="1" class="aq-stop" stop-opacity="0"/></radialGradient></defs>' +
  '<ellipse class="floor" cx="40" cy="90" rx="28" ry="4" fill="url(#ca-pf)"/>' +
  '<g class="flow"><path d="M29 9q-2.5-4 0-8"/><path d="M40 7q-2.5-4 0-8"/><path d="M51 9q-2.5-4 0-8"/></g>' +
  '<g class="clean"><circle cx="33" cy="8" r="1.2"/><circle cx="45" cy="6" r="1"/><circle cx="38" cy="10" r=".9"/><circle cx="49" cy="10" r="1.1"/></g>' +
  '<g class="dust dust-l"><circle cx="8" cy="58" r="1.4"/><circle cx="5" cy="70" r="1.1"/><circle cx="10" cy="80" r="1.3"/></g>' +
  '<g class="dust dust-r"><circle cx="72" cy="54" r="1.2"/><circle cx="75" cy="66" r="1.4"/><circle cx="70" cy="77" r="1.1"/></g>';

// The top fan seen from the front, squashed into an ellipse of radius `r` at (40, `y`).
const caRotor = (y, r) =>
  `<g transform="translate(40 ${y}) scale(${r / 18} ${(r / 18) * 0.26})"><g class="rotor">` +
  [0, 60, 120, 180, 240, 300].map((a) => `<path transform="rotate(${a})" d="M0 0C5-7 13-8 18-2C12-1 6 1 0 0Z"/>`).join("") +
  '<circle r="3.2" fill="#c3cad2"/></g></g>';

const caDots = (fn) => {
  let s = "";
  fn((x, y, r) => {
    s += `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${r.toFixed(2)}"/>`;
  });
  return s;
};

const CA_PURIFIER_ARTS = {
  // A tall box with slightly rounded corners: air out of the top grille, in through the fine perforation of the lower
  // half, a round display showing the PM2.5 above a small air quality light.
  tower: (display) =>
    '<rect x="18.5" y="7" width="43" height="81" rx="4.5" fill="url(#ca-pb)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<rect x="21" y="7.8" width="38" height="2.6" rx="1.3" fill="#d5dbe2"/>' +
    `<path d="${Array.from({ length: 12 }, (_, i) => `M${22.6 + i * 3.1} 8.1v2`).join("")}" stroke="#aab3bd" stroke-width=".7"/>` +
    '<circle cx="40" cy="25" r="7.4" fill="#1d2632" stroke="#c3cad2" stroke-width=".8"/>' +
    `<text class="pmv" x="40" y="24" text-anchor="middle">${caEsc(display)}</text>` +
    '<circle class="ring" cx="40" cy="29.2" r="1.3"/>' +
    `<g fill="#c3cad2">${caDots((dot) => {
      for (let row = 0; row < 15; row++) {
        const y = 46 + row * 2.75;
        for (let x = 22.2 + (row % 2) * 1.4; x <= 58; x += 2.8) dot(x, y, 0.6);
      }
    })}</g>`,
  // A round cylinder drawing air all around, with a small round display at the top.
  cylinder: () =>
    '<path d="M21 13V85A19 4.6 0 0 0 59 85V13Z" fill="url(#ca-pc)" stroke="#c3cad2" stroke-width="1.2"/>' +
    `<ellipse cx="40" cy="13" rx="19" ry="4.6" fill="url(#ca-pt)" stroke="#c3cad2" stroke-width="1"/>${caRotor(13, 16)}` +
    '<circle cx="40" cy="25" r="5.4" fill="#1d2632"/><circle class="ring" cx="40" cy="25" r="3.6"/>' +
    `<g fill="#aeb7c2">${caDots((dot) => {
      for (let y = 36; y <= 82; y += 3.6) {
        for (let a = -75; a <= 75; a += 15) {
          const t = (a * Math.PI) / 180;
          dot(40 + 17.6 * Math.sin(t), y + 1.6 * (1 - Math.cos(t)), 0.25 + 0.75 * Math.cos(t));
        }
      }
    })}</g>`,
  // A Dyson-style bladeless unit: a cylindrical base with the display and air-quality ring, topped by a tall hollow
  // loop amplifier. Clean air rises through the loop opening; there are no blades to turn.
  dyson: (display) =>
    '<rect x="30.5" y="52" width="19" height="36" rx="7.5" fill="url(#ca-pc)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<ellipse cx="40" cy="52" rx="9.5" ry="2.4" fill="#eef1f4" stroke="#c3cad2" stroke-width=".8"/>' +
    '<rect x="28.6" y="6" width="22.8" height="52" rx="11.4" fill="none" stroke="url(#ca-pb)" stroke-width="8"/>' +
    '<rect x="24.4" y="1.8" width="31.2" height="60.4" rx="15.6" fill="none" stroke="#c3cad2" stroke-width="1"/>' +
    '<rect x="32.8" y="10.2" width="14.4" height="43.6" rx="7.2" fill="none" stroke="#aab3bd" stroke-width=".8"/>' +
    '<circle cx="40" cy="70" r="6.4" fill="#1d2632" stroke="#c3cad2" stroke-width=".7"/>' +
    `<text class="pmv" x="40" y="69.4" text-anchor="middle">${caEsc(display)}</text>` +
    '<circle class="ring" cx="40" cy="74.4" r="1.2"/>' +
    '<g class="jet"><path d="M40 50V28"/><path d="M35.5 50V33"/><path d="M44.5 50V33"/></g>',
  // SwitchBot Air Purifier: a squat white column with generously rounded corners, the fan under a dark round outlet on
  // top, a round display with its air quality ring high on the front and a fine fabric-like perforation below, on a
  // light grey foot.
  switchbot: (display) =>
    '<rect x="15" y="15" width="50" height="73" rx="15" fill="url(#ca-pb)" stroke="#c3cad2" stroke-width="1.2"/>' +
    `<ellipse cx="40" cy="15.5" rx="19" ry="4" fill="url(#ca-pt)" stroke="#c3cad2" stroke-width=".8"/>${caRotor(15.5, 16)}` +
    '<circle cx="40" cy="32" r="7.6" fill="#1d2632" stroke="#c3cad2" stroke-width=".8"/>' +
    `<text class="pmv" x="40" y="31.4" text-anchor="middle">${caEsc(display)}</text>` +
    '<circle class="ring" cx="40" cy="32" r="9.8"/>' +
    `<g fill="#c9d0d8">${caDots((dot) => {
      for (let row = 0; row < 12; row++) {
        const y = 48 + row * 2.8;
        for (let x = 21 + (row % 2) * 1.4; x <= 59.5; x += 2.8) dot(x, y, 0.55);
      }
    })}</g>` +
    '<rect x="17" y="83" width="46" height="5" rx="2.5" fill="#d5dbe2"/>',
  // SwitchBot Air Purifier Table: a round side table — a warm wooden top with its wireless charging pad, the light strip
  // under its rim glowing in the air quality colour — on the purifier's perforated cylinder.
  switchbot_table: (display) =>
    '<path d="M23 30V84A17 4.2 0 0 0 57 84V30Z" fill="url(#ca-pc)" stroke="#c3cad2" stroke-width="1.2"/>' +
    `<g fill="#aeb7c2">${caDots((dot) => {
      for (let y = 40; y <= 80; y += 3.4) {
        for (let a = -75; a <= 75; a += 15) {
          const t = (a * Math.PI) / 180;
          dot(40 + 15.6 * Math.sin(t), y + 1.4 * (1 - Math.cos(t)), 0.25 + 0.7 * Math.cos(t));
        }
      }
    })}</g>` +
    '<rect x="33" y="39" width="14" height="5.4" rx="1.6" fill="#1d2632"/>' +
    `<text class="pmv" x="40" y="41.9" text-anchor="middle">${caEsc(display)}</text>` +
    '<ellipse class="ring" cx="40" cy="28.6" rx="27" ry="4.6"/>' +
    '<path d="M8 21V24.5A32 6 0 0 0 72 24.5V21Z" fill="#9c7650"/>' +
    '<ellipse cx="40" cy="21" rx="32" ry="6" fill="#c9a27a" stroke="#9c7650" stroke-width=".8"/>' +
    '<ellipse cx="40" cy="21" rx="7" ry="1.6" fill="none" stroke="#f1e2cf" stroke-width=".8" opacity=".9"/>',
  // A square box: air out of the slatted top, in through the vertical slots of the lower front, a display ring above.
  box: () =>
    '<rect x="12" y="17" width="56" height="71" rx="7" fill="url(#ca-pb)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<rect x="17" y="19" width="46" height="5" rx="2.5" fill="#3a434e"/>' +
    `<path d="${Array.from({ length: 14 }, (_, i) => `M${19.5 + i * 3.1} 19.6v3.8`).join("")}" stroke="#8b96a3" stroke-width=".9"/>` +
    '<circle cx="40" cy="38" r="7.2" fill="#1d2632"/><circle class="ring" cx="40" cy="38" r="5"/>' +
    '<path d="M16 50.5h48" stroke="#d5dbe2" stroke-width="1"/>' +
    `<g fill="#c3cad2">${Array.from({ length: 12 }, (_, i) => `<rect x="${(18.6 + i * 3.8).toFixed(1)}" y="55" width="1.5" height="27" rx=".75"/>`).join("")}</g>`,
};

const caPurifierArt = (variant, display = "") =>
  `<svg viewBox="0 0 80 94" aria-hidden="true">${CA_PURIFIER_COMMON}${(CA_PURIFIER_ARTS[variant] || CA_PURIFIER_ARTS.tower)(display)}</svg>`;

// The shape that looks most like the device: the bladeless loop for a Dyson (Pure Cool, Hot+Cool, Humidify+Cool…),
// square for a Smartmi box (P1, P2…), round for a cylinder (Xiaomi 4, 4 Lite / Compact / Pro, Elite, Smartmi E1…),
// a tower otherwise.
// `model`: the device model, which tells the SwitchBot Table from a purifier its owner named « Table… ».
const caPurifierVariant = (text, model = "") => {
  const s = String(text).toLowerCase();
  if (/switch\s?bot|wonderlabs/.test(s)) return /\btable\b/i.test(model || s) ? "switchbot_table" : "switchbot";
  if (/dyson|pure (cool|hot)|hot\s*\+?\s*cool|cool me|humidify|big\s*\+?\s*quiet|\b(tp|hp|ph|bp)\d|\bam(0[67]|11)\b/.test(s)) return "dyson";
  // Midea's purifiers are square boxes too.
  if (/smartmi.*\bp\d\b|\bp[12]\b|airp\.(mp|p\d)|midea/.test(s)) return "box";
  if (/\b4\b|4 lite|4 compact|4 pro|elite|compact|\be1\b|cylind|round/.test(s)) return "cylinder";
  return "tower";
};

CA_ART.purifier = {
  variants: ["tower", "cylinder", "box", "dyson", "switchbot", "switchbot_table"],
  guess: caPurifierVariant,
  render: (variant, s) => ({ svg: caPurifierArt(variant, s.running ? s.display : ""), style: `--ca-spin:${caSpin(s.pct)}s;--ca-aq:${s.aqColor || CA_FAN_COLOR}` }),
  styles: `
    .k-purifier .rotor { fill: #8b96a3; transform-box: fill-box; transform-origin: center; }
    .k-purifier .ring { fill: none; stroke: #6b7682; stroke-width: 1.8; }
    .k-purifier .pmv { font: 600 6px/1 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; fill: #6fc8ff; dominant-baseline: middle; }
    .k-purifier.running .ring { stroke: var(--ca-aq); filter: drop-shadow(0 0 2px var(--ca-aq)); }
    .k-purifier .aq-stop { stop-color: var(--ca-aq); }
    .k-purifier .floor { opacity: 0; transition: opacity .6s; }
    .k-purifier .flow { fill: none; stroke: var(--ca-aq); stroke-width: 1.7; stroke-linecap: round; }
    .k-purifier .jet { fill: none; stroke: var(--ca-aq); stroke-width: 1.7; stroke-linecap: round; }
    .k-purifier .jet path { opacity: 0; transform-box: view-box; transform-origin: 40px 50px; }
    .k-purifier.running .jet path { animation: ca-jet 1.9s ease-out infinite; }
    .k-purifier.running .jet path:nth-child(2) { animation-delay: .5s; }
    .k-purifier.running .jet path:nth-child(3) { animation-delay: 1s; }
    @keyframes ca-jet { 0% { opacity: 0; transform: translateY(8px) scaleY(.5); } 40% { opacity: .95; } 100% { opacity: 0; transform: translateY(-16px) scaleY(1); } }
    .k-purifier .clean { fill: #8fd3ff; }
    .k-purifier .dust { fill: #a1887f; }
    .k-purifier .flow path, .k-purifier .clean circle, .k-purifier .dust circle { opacity: 0; transform-box: view-box; }
    .k-purifier.running .floor { opacity: 1; animation: ca-glow 2.4s ease-in-out infinite alternate; }
    .k-purifier.running .rotor { animation: ca-spin var(--ca-spin, 1s) linear infinite; }
    .k-purifier.running .flow path { animation: ca-rise 2.1s ease-out infinite; }
    .k-purifier.running .flow path:nth-child(2) { animation-delay: .7s; }
    .k-purifier.running .flow path:nth-child(3) { animation-delay: 1.4s; }
    .k-purifier.running .clean circle { animation: ca-rise 2.6s ease-out infinite; }
    .k-purifier.running .clean circle:nth-child(2) { animation-delay: .65s; }
    .k-purifier.running .clean circle:nth-child(3) { animation-delay: 1.3s; }
    .k-purifier.running .clean circle:nth-child(4) { animation-delay: 1.95s; }
    .k-purifier.running .dust-l circle { animation: ca-suck-l 2.4s ease-in infinite; }
    .k-purifier.running .dust-r circle { animation: ca-suck-r 2.4s ease-in infinite; }
    .k-purifier.running .dust circle:nth-child(2) { animation-delay: .8s; }
    .k-purifier.running .dust circle:nth-child(3) { animation-delay: 1.6s; }
    .k-purifier.running .ring { animation: ca-blink 3s ease-in-out infinite; }
    @keyframes ca-glow { from { opacity: .45; } to { opacity: 1; } }
    @keyframes ca-suck-l { 0% { opacity: 0; transform: translateX(-6px); } 30% { opacity: .85; } 100% { opacity: 0; transform: translateX(13px); } }
    @keyframes ca-suck-r { 0% { opacity: 0; transform: translateX(6px); } 30% { opacity: .85; } 100% { opacity: 0; transform: translateX(-13px); } }
  `,
};

/*
 * climate-air-aircon-card and its mini card: an air conditioner (a climate entity that can cool, dry or blow) with its
 * mode, target temperature, fan and swing modes, measurements and options. The target and the controls come from
 * CaClimateCard (shared.js).
 */

// Illustrations: the display shows the target, the flap swings with the swing mode, and the air flowing out takes the
// mode color, with snowflakes when cooling, shimmer when heating and droplets when drying. While the compressor runs
// the status light breathes (and the outdoor fan of a window split turns). Four shapes: a wall split unit, a portable
// unit with its exhaust hose, a window split (indoor tower, outdoor unit hung outside the window), and a portasplit
// (Midea PortaSplit: an indoor console and an outdoor condenser side by side, joined by a looping flexible hose), and
// Midea's other shapes: a Breezeless wall unit (its front of micro-holes), a floor console, a box window unit set in its
// window, and a Duo portable (one wide hose-in-hose); `illustration: auto` picks one from the device model and name.
const caSnow = (x, y) => `<path d="M${x} ${y}v5M${x - 2.2} ${y + 1.25}l4.4 2.5M${x - 2.2} ${y + 3.75}l4.4-2.5"/>`;
const caDrop = (x, y) => `<path d="M${x} ${y}q-2 3 0 4.5t0-4.5Z"/>`;
const caWave = (x, y) => `<path d="M${x} ${y}q-1.5 2 0 4t0 4"/>`;

// The air and its particles: falling below a wall unit, rising above the outlet of the others (`up`).
const caAirFx = (xs, y, up) => {
  const cls = up ? " up" : "";
  const air = up ? (x) => `<path d="M${x} ${y}q-3-4 0-8t0-8"/>` : (x) => `<path d="M${x} ${y}q4 6 0 12t0 12"/>`;
  const pts = up
    ? [
        [xs[0] + 3, y - 10],
        [xs[2] - 3, y - 6],
        [xs[1] + 2, y - 15],
      ]
    : [
        [28, y + 8],
        [50, y + 14],
        [39, y + 24],
      ];
  return (
    `<g class="air${cls}">${xs.map(air).join("")}</g>` +
    `<g class="flakes${cls}">${pts.map(([x, py]) => caSnow(x, py)).join("")}</g>` +
    `<g class="drops${cls}">${pts.map(([x, py]) => caDrop(x, py)).join("")}</g>` +
    `<g class="heat${cls}">${pts.map(([x, py]) => caWave(x, py)).join("")}</g>`
  );
};

const caDisplay = (x, y, w, text) =>
  `<rect x="${x}" y="${y}" width="${w}" height="9" rx="2.5" fill="#1d2632"/><text class="disp" x="${x + w / 2}" y="${y + 6.8}" text-anchor="middle">${caEsc(text)}</text>`;

const caGrille = (x1, x2, y1, y2, step) =>
  `<path d="${Array.from({ length: Math.floor((y2 - y1) / step) + 1 }, (_, i) => `M${x1} ${y1 + i * step}H${x2}`).join("")}" stroke="#d5dbe2" stroke-width="1"/>`;

const CA_AIRCON_ARTS = {
  split: (display) =>
    '<ellipse class="floor" cx="40" cy="89" rx="30" ry="4" fill="url(#ca-af)"/>' +
    caAirFx([20, 40, 60], 52, false) +
    '<rect x="3" y="14" width="74" height="31" rx="8" fill="url(#ca-ab)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<path d="M11 19h58M11 22h58" stroke="#dfe4ea" stroke-width="1.1"/>' +
    caDisplay(51, 25, 19, display) +
    '<circle class="led" cx="11" cy="29.5" r="1.5"/>' +
    '<rect x="8" y="38.5" width="64" height="4.5" rx="2.2" fill="#3a434e"/>' +
    '<g class="flap"><path d="M9 41h62l-2.5 4.2H11.5Z" fill="#eef1f4" stroke="#aab3bd" stroke-width=".8" stroke-linejoin="round"/></g>',
  portable: (display) =>
    '<ellipse class="floor" cx="41" cy="89" rx="26" ry="4" fill="url(#ca-af)"/>' +
    '<path d="M23 34C9 34 5 26 5 6" fill="none" stroke="#b6bfc9" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M23 34C9 34 5 26 5 6" fill="none" stroke="#8f9aa6" stroke-width="7" stroke-dasharray="1 2.2" opacity=".45"/>' +
    caAirFx([30, 41, 52], 12, true) +
    '<rect x="20" y="13" width="42" height="72" rx="8" fill="url(#ca-ab2)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<rect x="25" y="16" width="32" height="10" rx="3" fill="#3a434e"/>' +
    '<g class="flap"><rect x="26.5" y="17.6" width="29" height="1.7" rx=".8" fill="#eef1f4"/><rect x="26.5" y="20.6" width="29" height="1.7" rx=".8" fill="#eef1f4"/><rect x="26.5" y="23.6" width="29" height="1.7" rx=".8" fill="#eef1f4"/></g>' +
    caDisplay(31.5, 31, 19, display) +
    '<circle class="led" cx="26" cy="35.5" r="1.4"/>' +
    caGrille(26, 56, 50, 76, 3.5) +
    '<circle cx="27" cy="87" r="2.6" fill="#5d6874"/><circle cx="55" cy="87" r="2.6" fill="#5d6874"/>',
  window: (display) =>
    '<ellipse class="floor" cx="57" cy="89" rx="20" ry="3.6" fill="url(#ca-af)"/>' +
    '<rect x="33" y="4" width="4.5" height="84" rx="1" fill="#d5dbe2" stroke="#b6bfc9" stroke-width=".8"/>' +
    '<rect x="1" y="55" width="37" height="3" rx="1" fill="#c3cad2"/>' +
    '<path d="M16 29V21Q16 15 22 15H48Q53 15 53 21V30" fill="none" stroke="#b6bfc9" stroke-width="3.2" stroke-linecap="round"/>' +
    '<rect x="3" y="28" width="27" height="27" rx="3.5" fill="url(#ca-ab)" stroke="#c3cad2" stroke-width="1.1"/>' +
    '<circle cx="16.5" cy="41.5" r="9.5" fill="#3a434e"/>' +
    '<g class="ofan" fill="#aab3bd"><circle cx="16.5" cy="41.5" r="10" fill="none"/>' +
    [0, 120, 240].map((a) => `<path transform="rotate(${a} 16.5 41.5)" d="M16.5 41.5C18 37 21 34.5 24 35.5C24.5 38.5 21 41 16.5 41.5Z"/>`).join("") +
    '<circle cx="16.5" cy="41.5" r="1.8" fill="#d5dbe2"/></g>' +
    '<g fill="none" stroke="#c3cad2" stroke-width=".7">' +
    '<circle cx="16.5" cy="41.5" r="9.5"/><circle cx="16.5" cy="41.5" r="6.5" stroke-opacity=".7"/><circle cx="16.5" cy="41.5" r="3.5" stroke-opacity=".55"/>' +
    [0, 45, 90, 135].map((a) => `<path transform="rotate(${a} 16.5 41.5)" d="M7 41.5H26" stroke-opacity=".4"/>`).join("") +
    "</g>" +
    caAirFx([50, 57, 64], 26, true) +
    '<rect x="42" y="28" width="30" height="58" rx="7" fill="url(#ca-ab2)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<rect x="46" y="31" width="22" height="7" rx="2.5" fill="#3a434e"/>' +
    '<g class="flap"><rect x="47.3" y="32.3" width="19.4" height="1.5" rx=".7" fill="#eef1f4"/><rect x="47.3" y="35.1" width="19.4" height="1.5" rx=".7" fill="#eef1f4"/></g>' +
    caDisplay(48, 42, 18, display) +
    '<circle class="led" cx="57" cy="55" r="1.3"/>' +
    caGrille(47, 67, 61, 80, 3.2),
  portasplit: (display) =>
    '<ellipse class="floor" cx="40" cy="89" rx="34" ry="4" fill="url(#ca-af)"/>' +
    // the looping flexible hose joining the indoor console to the top-left of the outdoor condenser (white, ribbed)
    '<path d="M31 33C33 15 52 16 50 46" fill="none" stroke="#b6bfc9" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M31 33C33 15 52 16 50 46" fill="none" stroke="#f1f4f7" stroke-width="4.2" stroke-linecap="round"/>' +
    '<path d="M31 33C33 15 52 16 50 46" fill="none" stroke="#b6bfc9" stroke-width="4.2" stroke-dasharray=".8 2.4" stroke-linecap="butt" opacity=".65"/>' +
    // conditioned air rising from the indoor console top
    caAirFx([13, 20, 27], 33, true) +
    // --- indoor console (left): grey upper band, white body, casters ---
    '<rect x="4" y="33" width="32" height="53" rx="7" fill="url(#ca-ab2)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<path d="M4 40Q4 33 11 33H29Q36 33 36 40V51H4Z" fill="#c9d0d8"/>' +
    '<rect x="8" y="33.3" width="24" height="3" rx="1.5" fill="#3a434e"/>' +
    '<g class="flap"><rect x="9" y="34" width="22" height="1.4" rx=".6" fill="#eef1f4"/></g>' +
    '<circle cx="11" cy="44" r="1.3" fill="#9aa5b1"/>' +
    caDisplay(17, 40, 15, display) +
    '<circle class="led" cx="33" cy="44" r="1.1"/>' +
    '<circle cx="10" cy="87" r="2.3" fill="#5d6874"/><circle cx="30" cy="87" r="2.3" fill="#5d6874"/>' +
    // --- outdoor condenser (right): fan behind a round guard (concentric rings + spokes) ---
    '<rect x="42" y="45" width="34" height="37" rx="5" fill="url(#ca-ab)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<rect x="45.5" y="48" width="11" height="3" rx="1.2" fill="none" stroke="#c3cad2" stroke-width=".7"/>' +
    '<circle cx="60" cy="64.5" r="14" fill="#2b333d"/>' +
    // the invisible circle centred on (60,64.5) forces the group's bbox symmetric, so `transform-origin: center` spins true (no wobble)
    '<g class="ofan" fill="#6b7682"><circle cx="60" cy="64.5" r="13" fill="none"/>' +
    [0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a} 60 64.5)" d="M60 64.5C63 58 68 56 71 58.5C70 62.5 65 64.5 60 64.5Z"/>`).join("") +
    '<circle cx="60" cy="64.5" r="2" fill="#aab3bd"/></g>' +
    '<g fill="none" stroke="#c3cad2" stroke-width=".8">' +
    '<circle cx="60" cy="64.5" r="14"/><circle cx="60" cy="64.5" r="9.7" stroke-opacity=".7"/><circle cx="60" cy="64.5" r="5.4" stroke-opacity=".55"/>' +
    [0, 45, 90, 135].map((a) => `<path transform="rotate(${a} 60 64.5)" d="M46 64.5H74" stroke-opacity=".45"/>`).join("") +
    "</g>" +
    '<rect x="45" y="82" width="3.5" height="3" rx="1" fill="#5d6874"/><rect x="69.5" y="82" width="3.5" height="3" rx="1" fill="#5d6874"/>',
  // Midea Breezeless: a wall unit with rounded ends, the left of its front a panel of micro-holes the air seeps
  // through, the display on the right, and its flap.
  breezeless: (display) =>
    '<ellipse class="floor" cx="40" cy="89" rx="30" ry="4" fill="url(#ca-af)"/>' +
    caAirFx([20, 40, 60], 52, false) +
    '<rect x="3" y="13" width="74" height="32" rx="11" fill="url(#ca-ab)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<rect x="8" y="18" width="40" height="18" rx="5" fill="#f4f6f8" stroke="#d5dbe2" stroke-width=".8"/>' +
    `<g fill="#aab3bd">${Array.from({ length: 6 }, (_, j) =>
      Array.from({ length: 14 }, (_, i) => `<circle cx="${(11 + i * 2.6 + (j % 2) * 1.3).toFixed(1)}" cy="${(20.6 + j * 2.6).toFixed(1)}" r=".55"/>`).join(""),
    ).join("")}</g>` +
    caDisplay(53, 23, 18, display) +
    '<circle class="led" cx="62" cy="35" r="1.4"/>' +
    '<rect x="9" y="38.5" width="62" height="4.5" rx="2.2" fill="#3a434e"/>' +
    '<g class="flap"><path d="M10 41h60l-2.5 4.2H12.5Z" fill="#eef1f4" stroke="#aab3bd" stroke-width=".8" stroke-linejoin="round"/></g>',
  // A floor console: a low wide unit on its feet, the air out of the louvre on its top, in through the grille below.
  console: (display) =>
    '<ellipse class="floor" cx="40" cy="89" rx="32" ry="4" fill="url(#ca-af)"/>' +
    caAirFx([26, 40, 54], 36, true) +
    '<rect x="9" y="37" width="62" height="48" rx="6" fill="url(#ca-ab2)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<rect x="14" y="39.5" width="52" height="6" rx="2.5" fill="#3a434e"/>' +
    '<g class="flap"><rect x="15.5" y="40.6" width="49" height="1.5" rx=".7" fill="#eef1f4"/><rect x="15.5" y="43.2" width="49" height="1.5" rx=".7" fill="#eef1f4"/></g>' +
    caDisplay(31, 50, 18, display) +
    '<circle class="led" cx="16" cy="54.5" r="1.4"/>' +
    '<path d="M13 62.5h54" stroke="#d5dbe2" stroke-width="1"/>' +
    caGrille(16, 64, 66, 80, 3.4) +
    '<rect x="13" y="85" width="6" height="3" rx="1" fill="#5d6874"/><rect x="61" y="85" width="6" height="3" rx="1" fill="#5d6874"/>',
  // A box window unit (Midea EasyCool…) seen from the room: the sash lowered onto it, its louvres at the top, the
  // intake grille and the display below, on the sill.
  window_box: (display) =>
    '<ellipse class="floor" cx="40" cy="89" rx="28" ry="3.6" fill="url(#ca-af)"/>' +
    '<rect x="2" y="4" width="76" height="25" rx="1.5" fill="#dceaf5" fill-opacity=".55" stroke="#b6bfc9" stroke-width="1.6"/>' +
    '<path d="M40 4V29M4 16.5H76" stroke="#c3cad2" stroke-width="1.1"/>' +
    '<rect x="1" y="4" width="4" height="61" rx="1" fill="#d5dbe2" stroke="#b6bfc9" stroke-width=".8"/>' +
    '<rect x="75" y="4" width="4" height="61" rx="1" fill="#d5dbe2" stroke="#b6bfc9" stroke-width=".8"/>' +
    caAirFx([22, 40, 58], 44, false) +
    '<rect x="8" y="29" width="64" height="33" rx="4" fill="url(#ca-ab)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<rect x="12" y="32" width="56" height="9" rx="2.5" fill="#3a434e"/>' +
    '<g class="flap"><rect x="13.5" y="33.2" width="53" height="1.5" rx=".7" fill="#eef1f4"/><rect x="13.5" y="36" width="53" height="1.5" rx=".7" fill="#eef1f4"/><rect x="13.5" y="38.8" width="53" height="1.5" rx=".7" fill="#eef1f4"/></g>' +
    `<g fill="#c3cad2">${Array.from({ length: 11 }, (_, i) => `<rect x="${(13 + i * 3.4).toFixed(1)}" y="45" width="1.4" height="13" rx=".7"/>`).join("")}</g>` +
    caDisplay(51, 46, 17, display) +
    '<circle class="led" cx="59.5" cy="58" r="1.2"/>' +
    '<rect x="0" y="62" width="80" height="4" rx="1" fill="#c3cad2" stroke="#aab3bd" stroke-width=".6"/>',
  // Midea Duo: a portable unit whose one wide hose holds both the intake and the exhaust (hose-in-hose), the air out
  // of its top louvre.
  portable_duo: (display) =>
    '<ellipse class="floor" cx="44" cy="89" rx="26" ry="4" fill="url(#ca-af)"/>' +
    '<path d="M26 40C10 40 6 30 6 5" fill="none" stroke="#aab3bd" stroke-width="11" stroke-linecap="round"/>' +
    '<path d="M26 40C10 40 6 30 6 5" fill="none" stroke="#d5dbe2" stroke-width="8.4" stroke-linecap="round"/>' +
    '<path d="M26 40C10 40 6 30 6 5" fill="none" stroke="#8f9aa6" stroke-width="8.4" stroke-dasharray="1 2.4" opacity=".4"/>' +
    '<path d="M26 40C10 40 6 30 6 5" fill="none" stroke="#b6bfc9" stroke-width="3" stroke-linecap="round"/>' +
    caAirFx([34, 45, 56], 12, true) +
    '<rect x="23" y="13" width="44" height="72" rx="10" fill="url(#ca-ab2)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<rect x="28" y="16" width="34" height="10" rx="3" fill="#3a434e"/>' +
    '<g class="flap"><rect x="29.5" y="17.6" width="31" height="1.7" rx=".8" fill="#eef1f4"/><rect x="29.5" y="20.6" width="31" height="1.7" rx=".8" fill="#eef1f4"/><rect x="29.5" y="23.6" width="31" height="1.7" rx=".8" fill="#eef1f4"/></g>' +
    caDisplay(35.5, 31, 19, display) +
    '<circle class="led" cx="29" cy="35.5" r="1.4"/>' +
    '<circle cx="45" cy="58" r="11" fill="none" stroke="#d5dbe2" stroke-width="1.2"/>' +
    '<circle cx="45" cy="58" r="7.5" fill="none" stroke="#d5dbe2" stroke-width="1"/>' +
    '<circle cx="45" cy="58" r="3.6" fill="#e7ebef" stroke="#c3cad2" stroke-width=".8"/>' +
    '<circle cx="30" cy="87" r="2.6" fill="#5d6874"/><circle cx="60" cy="87" r="2.6" fill="#5d6874"/>',
};

const caAirconArt = (variant, display) =>
  '<svg viewBox="0 0 80 94" aria-hidden="true"><defs>' +
  '<linearGradient id="ca-ab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e1e6eb"/></linearGradient>' +
  '<linearGradient id="ca-ab2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#dfe4ea"/><stop offset=".45" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd5dc"/></linearGradient>' +
  '<radialGradient id="ca-af" cx=".5" cy=".5" r=".5"><stop offset="0" class="c-stop" stop-opacity=".45"/><stop offset="1" class="c-stop" stop-opacity="0"/></radialGradient></defs>' +
  (CA_AIRCON_ARTS[variant] || CA_AIRCON_ARTS.split)(display) +
  "</svg>";

// The shape that looks most like the device, from its model and name.
// Midea's model numbers tell some apart: MAW…V… the U-shaped window unit (window), MAW… the box window units, MAP… the
// portables; Breezeless, console, Duo and EasyCool by name.
const caAirconVariant = (text) => {
  const s = String(text).toLowerCase();
  if (/porta.?split/.test(s)) return "portasplit";
  if (/breeze.?less/.test(s)) return "breezeless";
  if (/\bconsole\b|floor.?(standing|console|unit|mounted)|allège|allege|truhe|consola|pavimento/.test(s)) return "console";
  if (/\bduo\b|hose.?in.?hose|dual.?hose|double.?(hose|gaine|tuyau)/.test(s)) return "portable_duo";
  if (/u.?shaped|saddle|\bmidea u\b|\bmaw\d+v/.test(s)) return "window";
  if (/easy.?cool|window.?box|box.?window|through.?the.?wall|\bmaw\d/.test(s)) return "window_box";
  if (/window|fen[eê]tre/.test(s)) return "window";
  if (/portable|mobile|monobloc|move|\bmap\d/.test(s)) return "portable";
  return "split";
};

CA_ART.aircon = {
  variants: ["split", "portable", "window", "portasplit", "breezeless", "console", "window_box", "portable_duo"],
  guess: caAirconVariant,
  render: (variant, s) => {
    const swing = String(s.swing || "off").toLowerCase();
    return {
      svg: caAirconArt(variant, s.display || ""),
      cls: [
        `m-${s.mode}`,
        s.active ? "active" : "",
        s.running && /vert|both|3d|all|^on$|^swing$/.test(swing) ? "swing-v" : "",
        s.running && (/hor|both|3d|all/.test(swing) || !/^(off|none)?$/i.test(s.swingH || "")) ? "swing-h" : "",
      ],
    };
  },
  styles: `
    .k-aircon .disp { font: 600 6.6px/1 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; fill: var(--ca-color); }
    .k-aircon .led { fill: #9aa5b1; }
    .k-aircon .c-stop { stop-color: var(--ca-color); }
    .k-aircon .floor { opacity: 0; transition: opacity .6s; }
    .k-aircon .air { fill: none; stroke: var(--ca-color); stroke-width: 1.8; stroke-linecap: round; }
    .k-aircon .flakes { fill: none; stroke: var(--ca-color); stroke-width: 1; stroke-linecap: round; }
    .k-aircon .drops { fill: var(--ca-color); }
    .k-aircon .heat { fill: none; stroke: var(--ca-color); stroke-width: 1.3; stroke-linecap: round; }
    .k-aircon .air path, .k-aircon .flakes path, .k-aircon .drops path, .k-aircon .heat path { opacity: 0; transform-box: view-box; }
    .k-aircon .flakes, .k-aircon .drops, .k-aircon .heat { display: none; }
    .k-aircon.m-cool .flakes, .k-aircon.m-dry .drops, .k-aircon.m-heat .heat { display: inline; }
    .k-aircon .flap { transform-box: fill-box; transform-origin: 50% 0; }
    .k-aircon .air { transform-box: fill-box; transform-origin: 50% 0; }
    .k-aircon .ofan { transform-box: fill-box; transform-origin: center; }
    .k-aircon.running .floor { opacity: 1; }
    .k-aircon.running .led { fill: var(--ca-color); }
    .k-aircon.running.active .led { animation: ca-blink 2s ease-in-out infinite; }
    .k-aircon.running .air path { animation: ca-fall 2.4s ease-in infinite; }
    .k-aircon.running .air path:nth-child(2) { animation-delay: .8s; }
    .k-aircon.running .air path:nth-child(3) { animation-delay: 1.6s; }
    .k-aircon.running:not(.active) .air path { animation-duration: 4.2s; }
    .k-aircon.running .flakes path, .k-aircon.running .drops path { animation: ca-fall 3s linear infinite; }
    .k-aircon.running .heat path { animation: ca-fall 2.6s ease-in-out infinite; }
    .k-aircon.running .flakes path:nth-child(2), .k-aircon.running .drops path:nth-child(2), .k-aircon.running .heat path:nth-child(2) { animation-delay: 1s; }
    .k-aircon.running .flakes path:nth-child(3), .k-aircon.running .drops path:nth-child(3), .k-aircon.running .heat path:nth-child(3) { animation-delay: 2s; }
    .k-aircon.running .up path { animation-name: ca-rise; }
    .k-aircon.running.active .ofan { animation: ca-spin .8s linear infinite; }
    .k-aircon.running.swing-v .flap { animation: ca-flap 3.2s ease-in-out infinite; }
    .k-aircon.running.swing-h .air { animation: ca-sway 4s ease-in-out infinite; }
    @keyframes ca-flap { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(2.3); } }
    @keyframes ca-sway { 0%, 100% { transform: skewX(0); } 25% { transform: skewX(14deg); } 75% { transform: skewX(-14deg); } }
  `,
};

/*
 * climate-air-humidifier-card and its mini card: a humidifier, a dehumidifier or an essential oil diffuser (a
 * humidifier entity) with its humidity, target, modes, water tank and options. Its device_class (dehumidifier) and its
 * model pick the illustration; the water level, the empty tank and the full bucket are roles of its device (shared.js).
 */

// Illustrations, large: mist rises out of a humidifier while it humidifies, drops fall into the bucket of a
// dehumidifier while dry air leaves its top, and the water level follows the tank sensor (red once nearly empty).
// Six shapes: an ultrasonic column, a clear tank on its base (Xiaomi / Deerma style), an evaporative tower with its
// fan, the VOCOlinc MistFlow (tapered column, clear tank band, light ring), the VOCOlinc FlowerBud essential oil diffuser
// (a white drop whose frosted cone glows in the colour of its mood light) and a dehumidifier with its bucket.
const caHumMist = (xs, y) => `<g class="mist">${xs.map((x) => `<path d="M${x} ${y}q-3-4 0-8t0-8"/>`).join("")}</g>`;

// The water in a tank: a clipped rectangle whose top waves, its height following `pct` (half full when unknown).
const caHumWater = (id, x, y, w, h, rx, pct) => {
  const p = pct == null ? 50 : Math.max(0, Math.min(100, pct));
  const top = +(y + h * (1 - p / 100)).toFixed(1);
  const step = w / 4;
  const wave = Array.from({ length: 6 }, () => `q${(step / 2).toFixed(1)}-2.2 ${step.toFixed(1)} 0`).join("");
  return (
    `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath>` +
    `<g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e8f1fa"/>` +
    `<g class="wave"><path class="water" d="M${x - step} ${top}${wave}V${y + h + 2}H${x - step}Z"/></g></g>`
  );
};

const caHumDisplay = (x, y, w, text) =>
  text ? `<rect x="${x}" y="${y}" width="${w}" height="9" rx="2.5" fill="#1d2632"/><text class="disp" x="${x + w / 2}" y="${y + 6.8}" text-anchor="middle">${caEsc(text)}</text>` : "";

const CA_HUM_DEFS =
  '<linearGradient id="ca-ug" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9bfc6"/><stop offset=".45" stop-color="#e2e5e9"/><stop offset="1" stop-color="#aeb5bd"/></linearGradient>' +
  '<linearGradient id="ca-ub" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e6eaef"/><stop offset=".45" stop-color="#ffffff"/><stop offset="1" stop-color="#d3d9e0"/></linearGradient>' +
  '<radialGradient id="ca-uf" cx=".5" cy=".5" r=".5"><stop offset="0" class="c-stop" stop-opacity=".45"/><stop offset="1" class="c-stop" stop-opacity="0"/></radialGradient>';

// The Rituals Perfume Genie: a bulb with a long tapered neck, traced from the device. Scent rises from the tip, the
// control slot sits at the foot; the metal is lit as a soft satin (a dome highlight, a foot shadow), brass or black.
// The body is opaque, so the cartridge level shows as a bar, not inside the illustration.
const CA_RITUALS_PATH =
  "M41.89 18 C41.9 18.04 41.91 18.08 41.96 18.22 C42.01 18.36 42.12 18.62 42.18 18.87 C42.24 19.12 42.32 19.41 42.35 19.74 C42.38 20.07 42.34 20.47 42.35 20.83 C42.36 21.19 42.39 21.52 42.4 21.92 C42.41 22.32 42.38 22.79 42.4 23.23 C42.42 23.67 42.51 24.07 42.52 24.54 C42.53 25.01 42.46 25.56 42.47 26.07 C42.48 26.58 42.56 27.08 42.59 27.59 C42.62 28.1 42.6 28.58 42.64 29.12 C42.68 29.66 42.76 30.24 42.81 30.86 C42.86 31.48 42.87 32.21 42.91 32.83 C42.95 33.45 43.03 33.95 43.05 34.57 C43.07 35.19 43.02 35.84 43.05 36.53 C43.08 37.22 43.16 38.02 43.2 38.71 C43.24 39.4 43.19 39.99 43.29 40.68 C43.39 41.37 43.62 42.1 43.8 42.86 C43.97 43.62 44.11 44.5 44.34 45.26 C44.57 46.02 44.81 46.68 45.18 47.44 C45.55 48.2 45.93 49.03 46.57 49.83 C47.21 50.63 47.98 51.39 49.01 52.23 C50.04 53.07 51.38 54.01 52.72 54.85 C54.06 55.69 55.61 56.42 57.06 57.25 C58.51 58.08 60.12 58.95 61.42 59.86 C62.72 60.77 63.88 61.79 64.83 62.7 C65.78 63.61 66.48 64.41 67.09 65.32 C67.7 66.23 68.2 67.21 68.52 68.15 C68.84 69.09 68.93 70.04 69 70.98 C69.07 71.92 69.14 72.88 68.93 73.82 C68.72 74.76 68.37 75.67 67.76 76.65 C67.15 77.63 66.4 78.73 65.27 79.71 C64.14 80.69 63.66 81.52 60.98 82.54 C58.29 83.56 54.19 85.26 49.16 85.81 C44.12 86.36 35.83 86.36 30.77 85.81 C25.72 85.26 21.58 83.56 18.83 82.54 C16.08 81.52 15.36 80.69 14.27 79.71 C13.18 78.73 12.78 77.63 12.28 76.65 C11.77 75.67 11.45 74.76 11.24 73.82 C11.03 72.88 10.94 71.92 11 70.98 C11.06 70.04 11.26 69.09 11.58 68.15 C11.9 67.21 12.29 66.23 12.89 65.32 C13.49 64.41 14.21 63.61 15.19 62.7 C16.17 61.79 17.49 60.77 18.75 59.86 C20.01 58.95 21.35 58.08 22.75 57.25 C24.15 56.42 25.74 55.69 27.14 54.85 C28.54 54.01 30.12 53.07 31.18 52.23 C32.24 51.39 32.88 50.63 33.51 49.83 C34.14 49.03 34.58 48.2 34.94 47.44 C35.3 46.68 35.48 46.02 35.69 45.26 C35.9 44.5 36.06 43.62 36.22 42.86 C36.38 42.1 36.53 41.37 36.63 40.68 C36.73 39.99 36.75 39.4 36.8 38.71 C36.85 38.02 36.9 37.22 36.95 36.53 C37 35.84 37.05 35.19 37.09 34.57 C37.13 33.95 37.15 33.45 37.17 32.83 C37.19 32.21 37.15 31.48 37.19 30.86 C37.23 30.24 37.35 29.66 37.43 29.12 C37.51 28.58 37.61 28.1 37.67 27.59 C37.74 27.08 37.8 26.58 37.82 26.07 C37.84 25.56 37.82 25.01 37.82 24.54 C37.82 24.07 37.82 23.67 37.82 23.23 C37.82 22.79 37.82 22.32 37.82 21.92 C37.82 21.52 37.82 21.19 37.82 20.83 C37.82 20.47 37.8 20.07 37.82 19.74 C37.84 19.41 37.86 19.12 37.92 18.87 C37.98 18.62 38.15 18.36 38.21 18.22 C38.27 18.08 38.28 18.04 38.3 18 Z";

// The two finishes of the Rituals diffuser: the metal gradient, the soft dome highlight, the foot shadow, the control
// slot, the status dot and the outline.
const CA_RITUALS_FINISH = {
  brass: {
    metal: ["#9b8452", "#bba86f", "#c6b27b", "#b29a61", "#937b48"],
    dome: ["#eee2c4", ".3"],
    foot: ["#5a4318", ".2"],
    vent: "#2a2113",
    led: "#e7dcc0",
    edge: "#6b4e18",
  },
  black: {
    metal: ["#2f2b2d", "#403c3c", "#474342", "#363233", "#2a2729"],
    dome: ["#827e7f", ".28"],
    foot: ["#000000", ".28"],
    vent: "#000000",
    led: "#827e7f",
    edge: "#000000",
  },
};

const caRitualsArt = (finish) => {
  const f = CA_RITUALS_FINISH[finish] || CA_RITUALS_FINISH.brass;
  const stops = ["0", ".32", ".5", ".7", "1"].map((o, i) => `<stop offset="${o}" stop-color="${f.metal[i]}"/>`).join("");
  return (
    "<defs>" +
    `<linearGradient id="ca-rmetal" x1="0" y1="0" x2="1" y2="0">${stops}</linearGradient>` +
    `<radialGradient id="ca-rdome" cx=".4" cy=".32" r=".52"><stop offset="0" stop-color="${f.dome[0]}" stop-opacity="${f.dome[1]}"/><stop offset="1" stop-color="${f.dome[0]}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="ca-rfoot" cx=".5" cy=".96" r=".55"><stop offset="0" stop-color="${f.foot[0]}" stop-opacity="${f.foot[1]}"/><stop offset="1" stop-color="${f.foot[0]}" stop-opacity="0"/></radialGradient>` +
    `<clipPath id="ca-rit"><path d="${CA_RITUALS_PATH}"/></clipPath>` +
    "</defs>" +
    '<ellipse class="floor" cx="40" cy="90" rx="25" ry="3.6" fill="url(#ca-uf)"/>' +
    // The scent rises from the tip of the neck; it starts low enough that its lit phase stays inside the
    // illustration (the svg overflows visibly for the floor shadow, so a higher start grazed the header). #78
    caHumMist([38.5, 40, 41.5], 22) +
    '<g clip-path="url(#ca-rit)">' +
    '<rect x="11" y="16" width="58" height="72" fill="url(#ca-rmetal)"/>' +
    '<rect x="11" y="16" width="58" height="72" fill="url(#ca-rdome)"/>' +
    '<rect x="11" y="16" width="58" height="72" fill="url(#ca-rfoot)"/>' +
    `<rect x="30" y="80.2" width="20" height="2.6" rx="1.3" fill="${f.vent}" opacity=".5"/>` +
    `<circle cx="40" cy="78.8" r=".7" fill="${f.led}"/>` +
    "</g>" +
    `<path d="${CA_RITUALS_PATH}" fill="none" stroke="${f.edge}" stroke-width=".4" opacity=".3"/>`
  );
};

const CA_HUM_ARTS = {
  column: (s) =>
    '<ellipse class="floor" cx="40" cy="90" rx="22" ry="3.5" fill="url(#ca-uf)"/>' +
    caHumMist([34, 40, 46], 20) +
    '<rect x="24" y="22" width="32" height="66" rx="15" fill="url(#ca-ub)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<ellipse cx="40" cy="24.5" rx="9" ry="3" fill="#3a434e"/>' +
    caHumDisplay(31, 34, 18, s.display) +
    '<circle class="led" cx="40" cy="47" r="1.4"/>' +
    caHumWater("ca-uw", 28, 52, 24, 32, 10, s.level) +
    '<rect x="28" y="52" width="24" height="32" rx="10" fill="none" stroke="#c3cad2" stroke-width=".8"/>',
  tank: (s) =>
    '<ellipse class="floor" cx="40" cy="90" rx="32" ry="3.5" fill="url(#ca-uf)"/>' +
    caHumMist([36, 40, 44], 13) +
    '<rect x="34" y="12" width="12" height="9" rx="3" fill="url(#ca-ub)" stroke="#c3cad2" stroke-width="1"/>' +
    caHumWater("ca-uw", 10, 20, 60, 40, 9, s.level) +
    '<rect x="10" y="20" width="60" height="40" rx="9" fill="#ffffff" fill-opacity=".18" stroke="#b6bfc9" stroke-width="1.1"/>' +
    '<path d="M16 26v28" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
    '<rect x="8" y="58" width="64" height="28" rx="7" fill="url(#ca-ub)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<circle class="knob" cx="40" cy="72" r="6"/>' +
    '<circle class="led" cx="20" cy="72" r="1.6"/>' +
    caHumDisplay(50, 67.5, 16, s.display),
  evaporative: (s) =>
    '<ellipse class="floor" cx="40" cy="90" rx="30" ry="3.5" fill="url(#ca-uf)"/>' +
    caHumMist([30, 40, 50], 12) +
    '<rect x="12" y="14" width="56" height="74" rx="9" fill="url(#ca-ub)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<path d="M20 20H60M20 24H60M20 28H60" stroke="#b6bfc9" stroke-width="1.4" stroke-linecap="round"/>' +
    '<circle cx="40" cy="48" r="15" fill="#3a434e"/>' +
    `<g class="rotor">${[0, 120, 240]
      .map((a) => `<path transform="rotate(${a} 40 48)" d="M40 48C38.5 42 40 36 45.5 35C47 40.5 44.5 45.5 40 48Z"/>`)
      .join("")}</g>` +
    '<circle cx="40" cy="48" r="2.6" fill="#d5dbe2"/>' +
    caHumDisplay(31, 65.5, 18, s.display) +
    caHumWater("ca-uw", 17, 77, 46, 8, 3, s.level) +
    '<rect x="17" y="77" width="46" height="8" rx="3" fill="none" stroke="#c3cad2" stroke-width=".8"/>',
  vocolinc: (s) =>
    '<ellipse class="floor glow" cx="40" cy="90" rx="22" ry="3.8" fill="url(#ca-uf)"/>' +
    caHumMist([36, 40, 44], 16) +
    '<path d="M28.5 86 L29.5 32 Q29.5 17.5 40 17.5 Q50.5 17.5 50.5 32 L51.5 86 Q51.5 88 49.5 88 H30.5 Q28.5 88 28.5 86 Z" fill="url(#ca-ub)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<ellipse cx="40" cy="19.5" rx="4.6" ry="1.7" fill="#3a434e"/>' +
    '<path d="M31 27H49" stroke="#dfe4ea" stroke-width="1"/>' +
    caHumWater("ca-uw", 30, 42, 20, 30, 3, s.level) +
    '<rect x="30" y="42" width="20" height="30" rx="3" fill="#ffffff" fill-opacity=".15" stroke="#b6bfc9" stroke-width=".8"/>' +
    caHumDisplay(32, 31, 16, s.display) +
    '<rect class="ring" x="29.5" y="78" width="21" height="4.5" rx="2.2"/>',
  // The VOCOlinc diffuser: a white drop, its frosted cone held between two raised lips and lit from inside, the seam of
  // its base (where the light line runs), two touch keys and two feet.
  diffuser: () =>
    '<ellipse class="floor glow" cx="40" cy="91" rx="26" ry="3.6" fill="url(#ca-uf)"/>' +
    // The scent rises from the top of the drop; it starts low enough that its lit phase stays inside the
    // illustration (the svg overflows visibly for the drop shadow, so a high start drew over the header). #78
    caHumMist([39, 40.5, 42], 22) +
    '<rect x="22" y="85" width="5" height="3.6" rx="1.2" fill="#b6bfc9"/><rect x="53" y="85" width="5" height="3.6" rx="1.2" fill="#b6bfc9"/>' +
    '<path d="M36.6 4.6 Q40 3.6 43.4 4.6 C46 22 56 38 63 50 C67.5 58 68.2 66 67.2 72 C66.2 80 62 86 54 86.6 H26 C18 86 13.8 80 12.8 72 C11.8 66 12.5 58 17 50 C24 38 34 22 36.6 4.6 Z" fill="url(#ca-ub)" stroke="#c3cad2" stroke-width="1.1"/>' +
    '<path class="bud" d="M36.6 4.6 Q40 3.6 43.4 4.6 C45 18 50 30 55 38 C57.4 42 56.4 46.2 52.4 48.4 C47 51.2 33 51.2 27.6 48.4 C23.6 46.2 22.6 42 25 38 C30 30 35 18 36.6 4.6 Z"/>' +
    '<path d="M42.6 8 C44.2 17 47 26 50.5 33" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" opacity=".55"/>' +
    '<path class="line" d="M13.2 68.6 Q40 70.4 66.8 68.6" fill="none" stroke-width="1.4" stroke-linecap="round"/>' +
    '<rect class="keys" x="31.8" y="72" width="7.8" height="3" rx="1.5" fill="none" stroke-width=".9"/>' +
    '<rect class="keys" x="40.4" y="72" width="7.8" height="3" rx="1.5" fill="none" stroke-width=".9"/>',
  dehumidifier: (s) =>
    '<ellipse class="floor" cx="40" cy="90" rx="28" ry="3.5" fill="url(#ca-uf)"/>' +
    `<g class="dry">${[32, 40, 48].map((x) => `<path d="M${x} 8q-2.5-3 0-6t0-6"/>`).join("")}</g>` +
    '<rect x="16" y="10" width="48" height="78" rx="8" fill="url(#ca-ub)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<rect x="22" y="14" width="36" height="8" rx="3" fill="#3a434e"/>' +
    '<path d="M25 16.5H55M25 19.5H55" stroke="#6b7682" stroke-width=".9"/>' +
    caHumDisplay(30, 26, 20, s.display) +
    '<circle class="led" cx="25" cy="30.5" r="1.4"/>' +
    '<path d="M23 39H57M23 43H57M23 47H57M23 51H57" stroke="#d5dbe2" stroke-width="1.4" stroke-linecap="round"/>' +
    caHumWater("ca-uw", 20, 58, 40, 26, 4, s.level) +
    '<rect x="20" y="58" width="40" height="26" rx="4" fill="#ffffff" fill-opacity=".15" stroke="#b6bfc9" stroke-width="1"/>' +
    '<g class="drip"><path d="M40 60q-1.6 2.6 0 4t0-4Z"/><path d="M36 60q-1.6 2.6 0 4t0-4Z"/></g>' +
    '<rect x="34" y="55.5" width="12" height="3" rx="1.5" fill="#9aa5b1"/>',
  // Midea's tower dehumidifier (MDDF…, MAD…C1…): a white body with rounded corners under its dark top panel (the dry
  // air out of it), the handle recessed in its side, the bucket below with its round float ring and the water seen
  // through the narrow window on its side, on four casters.
  dehumidifier_midea: (s) =>
    '<ellipse class="floor" cx="40" cy="90" rx="28" ry="3.5" fill="url(#ca-uf)"/>' +
    `<g class="dry">${[31, 40, 49].map((x) => `<path d="M${x} 9q-2.5-3 0-6t0-6"/>`).join("")}</g>` +
    '<rect x="16" y="12" width="48" height="74" rx="7" fill="url(#ca-ub)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<path d="M16 21V19Q16 12 23 12H57Q64 12 64 19V21Z" fill="#3a434e"/>' +
    '<path d="M22 16H58" stroke="#5d6874" stroke-width="1.6" stroke-linecap="round"/>' +
    '<rect x="17.6" y="24" width="4" height="7" rx="2" fill="#dfe4ea" stroke="#c3cad2" stroke-width=".7"/>' +
    caHumDisplay(32, 30, 20, s.display) +
    '<circle class="led" cx="42" cy="44" r="1.3"/>' +
    '<path d="M16.6 56H63.4" stroke="#c3cad2" stroke-width="1.1"/>' +
    caHumWater("ca-uw", 18.3, 60, 3.2, 22, 1.6, s.level) +
    '<rect x="18.3" y="60" width="3.2" height="22" rx="1.6" fill="#ffffff" fill-opacity=".2" stroke="#b6bfc9" stroke-width=".7"/>' +
    '<g class="drip"><path d="M19.9 57.5q-1.2 2 0 3t0-3Z"/></g>' +
    '<circle class="knob" cx="45" cy="71" r="5.6" stroke-width="2"/>' +
    '<circle cx="45" cy="71" r="4" fill="#eef1f4"/>' +
    '<circle cx="22" cy="87.5" r="2.3" fill="#3a434e"/><circle cx="58" cy="87.5" r="2.3" fill="#3a434e"/>',
  // Midea Cube: a compact cube (controls, display and the dry air out of its top grille) on its bucket, which pulls
  // out to hold more water (the seam of its extension), the water seen through its window.
  dehumidifier_cube: (s) =>
    '<ellipse class="floor" cx="40" cy="90" rx="28" ry="3.5" fill="url(#ca-uf)"/>' +
    `<g class="dry">${[31, 40, 49].map((x) => `<path d="M${x} 12q-2.5-3 0-6t0-6"/>`).join("")}</g>` +
    '<rect x="15" y="44" width="50" height="44" rx="5" fill="#e3e8ee" stroke="#b6bfc9" stroke-width="1.1"/>' +
    '<path d="M15.6 64H64.4" stroke="#b6bfc9" stroke-width="1"/><path d="M15.6 66H64.4" stroke="#d5dbe2" stroke-width=".8"/>' +
    caHumWater("ca-uw", 21, 69, 38, 15, 3, s.level) +
    '<rect x="21" y="69" width="38" height="15" rx="3" fill="#ffffff" fill-opacity=".15" stroke="#b6bfc9" stroke-width="1"/>' +
    '<rect x="31" y="48" width="18" height="3" rx="1.5" fill="#b6bfc9"/>' +
    '<g class="drip"><path d="M40 53q-1.6 2.6 0 4t0-4Z"/><path d="M44 53q-1.6 2.6 0 4t0-4Z"/></g>' +
    '<rect x="13" y="13" width="54" height="32" rx="6" fill="url(#ca-ub)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<rect x="18" y="15.5" width="44" height="6" rx="2.5" fill="#3a434e"/>' +
    `<path d="${Array.from({ length: 13 }, (_, i) => `M${20.5 + i * 3.2} 16.3v4.4`).join("")}" stroke="#6b7682" stroke-width=".9"/>` +
    caHumDisplay(30, 27, 20, s.display) +
    '<circle class="led" cx="21" cy="31.5" r="1.4"/><circle class="led" cx="59" cy="31.5" r="1.4"/>' +
    '<path d="M19 39.5H61" stroke="#d5dbe2" stroke-width="1.2" stroke-linecap="round"/>',
  // SwitchBot Humidifier: a small white cylinder, its clear tank above a solid base, the mist nozzle in the middle of
  // the domed lid and a light line round the foot.
  switchbot_humidifier: (s) =>
    '<ellipse class="floor" cx="40" cy="90" rx="24" ry="3.5" fill="url(#ca-uf)"/>' +
    caHumMist([37, 40, 43], 18) +
    '<path d="M22 66V84Q22 88 26 88H54Q58 88 58 84V66Z" fill="url(#ca-ub)" stroke="#c3cad2" stroke-width="1.2"/>' +
    caHumWater("ca-uw", 23, 30, 34, 36, 6, s.level) +
    '<rect x="23" y="30" width="34" height="36" rx="6" fill="#ffffff" fill-opacity=".18" stroke="#b6bfc9" stroke-width="1.1"/>' +
    '<path d="M27 35v26" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>' +
    '<path d="M24 31Q24 21 40 20Q56 21 56 31Z" fill="url(#ca-ub)" stroke="#c3cad2" stroke-width="1.1"/>' +
    '<ellipse cx="40" cy="21.5" rx="4.4" ry="1.4" fill="#3a434e"/>' +
    caHumDisplay(32, 71, 16, s.display) +
    '<circle class="led" cx="40" cy="83.5" r="1.3"/>',
  // SwitchBot Evaporative Humidifier: a white tower with rounded corners, the air out of the slotted top, a round
  // display, the fan turning behind its round front grille and the clear water tank window low on the front.
  switchbot_evaporative: (s) =>
    '<ellipse class="floor" cx="40" cy="90" rx="30" ry="3.5" fill="url(#ca-uf)"/>' +
    caHumMist([30, 40, 50], 12) +
    '<rect x="13" y="14" width="54" height="74" rx="13" fill="url(#ca-ub)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<rect x="19" y="16.5" width="42" height="7" rx="3.5" fill="#3a434e"/>' +
    `<path d="${Array.from({ length: 9 }, (_, i) => `M${22.5 + i * 4.4} 17.8v4.4`).join("")}" stroke="#8b96a3" stroke-width="1"/>` +
    '<circle cx="40" cy="48" r="10.5" fill="#3a434e" stroke="#c3cad2" stroke-width=".8"/>' +
    `<g class="rotor">${[0, 120, 240]
      .map((a) => `<path transform="rotate(${a} 40 48)" d="M40 48C38.9 44 40 40 43.8 39.3C44.8 43 43.1 46.4 40 48Z"/>`)
      .join("")}</g>` +
    '<circle cx="40" cy="48" r="2.4" fill="#d5dbe2"/>' +
    caHumDisplay(31, 28, 18, s.display) +
    caHumWater("ca-uw", 19, 63, 42, 20, 6, s.level) +
    '<rect x="19" y="63" width="42" height="20" rx="6" fill="#ffffff" fill-opacity=".18" stroke="#b6bfc9" stroke-width="1"/>' +
    '<path d="M23 67v12" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>' +
    '<circle class="led" cx="58" cy="32.5" r="1.3"/>',
  rituals: () => caRitualsArt("brass"),
  rituals_black: () => caRitualsArt("black"),
};

// `model`: the device model, which tells the SwitchBot humidifiers apart whatever their owner named them.
// Midea: the Cube dehumidifiers (MAD…S1Q…, MAD…PS1Q… with a pump) and the humidifiers (evaporative, with a wet pad).
const caHumidifierVariant = (text, model = "") => {
  const t = String(text || "");
  if (/dehumid|d[ée]shumid|entfeucht|deshumid|deumid|ontvocht|osusz|dehumidifier|\bmad\d|\bmddf/i.test(t))
    return /\bcube\b|\bmad\d+p?s1q/i.test(t) ? "dehumidifier_cube" : /midea|\bmddf|\bmad\d/i.test(t) ? "dehumidifier_midea" : "dehumidifier";
  if (/rituals|perfume.?genie/i.test(t)) return /black|noir|graphit|anthracit|\bdark\b/i.test(t) ? "rituals_black" : "rituals";
  if (/flower.?bud|diffus|aroma|essential|huile|vocolinc.*(fb|vf|ad)/i.test(t)) return "diffuser";
  if (/vocolinc|mistflow|vh1/i.test(t)) return "vocolinc";
  // SwitchBot: the Evaporative Humidifier (« Humidifier2 » in the Cloud API) or the ultrasonic Humidifier (WoHumi).
  if (/switch\s?bot|wonderlabs|wohumi/i.test(t)) return /evapor|humidifier\s?2/i.test(model || t) ? "switchbot_evaporative" : "switchbot_humidifier";
  if (/evapor|wick|cjxjsq|midea|wet.?pad|smartmi|zhimi|levoit.*(oasis|ev)|venta|stadler/i.test(t)) return "evaporative";
  if (/deerma|jsq|tank|r[ée]servoir|mjjsq|dem-/i.test(t)) return "tank";
  return "column";
};

const CA_HUM_LIT = ["vocolinc", "diffuser"];

// The colours offered for a device's light: a warm white (colour temperature) and seven colours.
const CA_LIGHT_COLORS = ["255,64,64", "255,140,0", "255,214,0", "64,220,96", "0,180,255", "64,96,255", "224,64,251"];
// The brightness of a light (0–1) for the glow, from 255.
const caLightLevel = (st) => (st?.state === "on" && st.attributes.brightness != null ? Math.max(0.25, Number(st.attributes.brightness) / 255) : 1);

CA_ART.humidifier = {
  variants: ["column", "tank", "evaporative", "vocolinc", "diffuser", "rituals", "rituals_black", "dehumidifier", "switchbot_humidifier", "switchbot_evaporative", "dehumidifier_cube", "dehumidifier_midea"],
  guess: caHumidifierVariant,
  render: (variant, s) => ({
    svg: `<svg viewBox="0 0 80 94" aria-hidden="true"><defs>${CA_HUM_DEFS}</defs>${(CA_HUM_ARTS[variant] || CA_HUM_ARTS.column)(s)}</svg>`,
    // Only the VOCOlinc shapes are lit by the device's light (an indicator light elsewhere draws nothing).
    cls: [`v-${variant || "column"}`, s.active ? "active" : "", s.low ? "low" : "", s.glow && CA_HUM_LIT.includes(variant) ? "lit" : ""],
    style: s.glow && CA_HUM_LIT.includes(variant) ? `--ca-glow:${s.glow};--ca-glow-o:${s.glowLevel ?? 1}` : "",
  }),
  styles: `
    .hero .picture.k-humidifier { width: 100px; height: 118px; }
    ha-card.mini .picture.k-humidifier { width: 64px; height: 76px; }
    .ic.pic:has(.k-humidifier), .ic.pic .picture.k-humidifier { width: 46px; height: 54px; }
    .dev:has(.ic.pic .k-humidifier) { grid-template-columns: 46px minmax(0, 1fr); }
    @container (max-width: 180px) { ha-card:not(.mini) .hero .picture.k-humidifier { width: 64px; height: 76px; } }
    .k-humidifier .c-stop { stop-color: var(--ca-color); }
    .k-humidifier .floor { opacity: 0; transition: opacity .6s; }
    .k-humidifier.running .floor { opacity: 1; }
    .k-humidifier .disp { font: 600 6.4px/1 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; fill: #9aa5b1; }
    .k-humidifier.running .disp { fill: var(--ca-color); }
    .k-humidifier .led { fill: #9aa5b1; }
    .k-humidifier.running .led { fill: var(--ca-color); }
    .k-humidifier.running.active .led { animation: ca-blink 2s ease-in-out infinite; }
    .k-humidifier .knob { fill: none; stroke: #b6bfc9; stroke-width: 1.6; }
    .k-humidifier.running .knob { stroke: var(--ca-color); }
    .k-humidifier .water { fill: #85b7eb; opacity: .75; transition: fill .6s; }
    .k-humidifier.low .water { fill: var(--error-color, #db4437); opacity: .55; }
    .k-humidifier .wave { transform-box: view-box; }
    .k-humidifier.running .wave { animation: ca-hum-wave 3.2s ease-in-out infinite; }
    .k-humidifier .rotor { fill: #aab3bd; transform-box: view-box; transform-origin: 40px 48px; }
    .k-humidifier.running .rotor { fill: var(--ca-color); animation: ca-spin 4s linear infinite; }
    .k-humidifier.running.active .rotor { animation-duration: 1.2s; }
    .k-humidifier .mist, .k-humidifier .dry { fill: none; stroke: var(--ca-color); stroke-width: 2; stroke-linecap: round; }
    .k-humidifier .mist { stroke: color-mix(in srgb, var(--ca-color) 55%, #ffffff); stroke-width: 2.6; }
    .k-humidifier .mist path, .k-humidifier .dry path { opacity: 0; transform-box: view-box; }
    .k-humidifier.running.active .mist path { animation: ca-rise 2.6s ease-out infinite; }
    .k-humidifier.running.active .dry path { animation: ca-rise 2.2s ease-out infinite; }
    .k-humidifier .mist path:nth-child(2), .k-humidifier .dry path:nth-child(2) { animation-delay: .85s; }
    .k-humidifier .mist path:nth-child(3), .k-humidifier .dry path:nth-child(3) { animation-delay: 1.7s; }
    .k-humidifier .drip { fill: #85b7eb; }
    .k-humidifier .drip path { opacity: 0; transform-box: view-box; }
    .k-humidifier.running.active .drip path { animation: ca-hum-drip 1.6s ease-in infinite; }
    .k-humidifier.running.active .drip path:nth-child(2) { animation-delay: .8s; }
    /* VOCOlinc: the light ring and the frosted cone take the colour of the device's light while it is on. */
    .k-humidifier .ring { fill: #c3cad2; }
    .k-humidifier .bud { fill: #f4f6f8; stroke: #c3cad2; stroke-width: .8; }
    .k-humidifier .line, .k-humidifier .keys { stroke: #c3cad2; }
    .k-humidifier.lit .ring { fill: var(--ca-glow); filter: drop-shadow(0 0 2px var(--ca-glow)); }
    .k-humidifier.lit .bud { fill: color-mix(in srgb, var(--ca-glow) calc(var(--ca-glow-o, 1) * 100%), #f4f6f8); stroke: none; filter: drop-shadow(0 0 calc(var(--ca-glow-o, 1) * 4px) var(--ca-glow)); }
    .k-humidifier.lit .line, .k-humidifier.lit .keys { stroke: var(--ca-glow); }
    .k-humidifier.lit .glow { opacity: 1; }
    .k-humidifier.lit .glow .c-stop, .k-humidifier.lit .c-stop { stop-color: var(--ca-glow); }
    @keyframes ca-hum-wave { 50% { transform: translateX(-4px); } }
    @keyframes ca-hum-drip { 0% { opacity: 0; transform: translateY(-2px); } 25% { opacity: .95; } 100% { opacity: 0; transform: translateY(16px); } }
  `,
};

return { CA_ART, CA_ART_STYLES, caVariant, caSpin, CA_MODE_COLORS, CA_FAN_COLOR };
})();
/* jscpd:ignore-end */
