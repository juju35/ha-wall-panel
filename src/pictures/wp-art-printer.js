// ── Printers (ha-printer-scanner-card) and 3D printers (ha-3d-printer-card) ──
// Copied from ha-printer-scanner-card src/discovery.js (hpIsHpDevice, hpBrandOf), src/illustrations.js, ha-3d-printer-card src/integrations.js (JOB_PHASES), src/helpers.js (clamp), src/printer-picture.js, src/styles.js (printer styles) — the repos stay independent: keep it in step by hand, never import across repos.
// Wrapped in its own scope, so its names never meet the card's. Left out of the duplication check: copies, by design.
/* jscpd:ignore-start */
const WP_ART_PRINTER = (() => {
const esc = rcEsc;

function hpBrandOf(device) {
  if (hpIsHpDevice(device)) return 'hp';
  var id = `${device?.manufacturer || ''} ${device?.model || ''} ${device?.name || ''}`.toLowerCase();
  return /\bbrother\b/.test(id) ? 'brother' : /\bepson\b/.test(id) ? 'epson' : /\bcanon\b/.test(id) ? 'canon' : null;
}

// ── Illustrations ────────────────────────────────────────────────────────────
// Drawn pictures (160 × 120): one per HP range and a generic printer for the other brands (IPP).
// Their `.screen` (control panel) lights up in the status color.

var HP_ART_DEFS = '<defs>' +
  '<linearGradient id="pc-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5f7f9"/><stop offset="1" stop-color="#cdd3da"/></linearGradient>' +
  '<linearGradient id="pc-dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#525965"/><stop offset="1" stop-color="#2a2e35"/></linearGradient>' +
  '<linearGradient id="pc-paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e6e9ee"/></linearGradient>' +
  '</defs><ellipse cx="80" cy="111" rx="64" ry="5" fill="#000" opacity="0.13"/>';

var HP_ART = {
  generic:
    '<rect x="42" y="6" width="76" height="40" rx="2" fill="url(#pc-paper)" stroke="#c3c9d1"/>' +
    '<path d="M52 16h56M52 23h56M52 30h38" stroke="#c9ced6" stroke-width="2.5" stroke-linecap="round"/>' +
    '<rect x="14" y="34" width="132" height="58" rx="14" fill="url(#pc-body)" stroke="#b5bcc6"/>' +
    '<rect x="20" y="37" width="120" height="8" rx="4" fill="#fff" opacity="0.6"/>' +
    '<rect x="100" y="50" width="34" height="14" rx="4" fill="#23272e"/><rect class="screen" x="103" y="53" width="28" height="8" rx="2"/>' +
    '<circle cx="28" cy="57" r="3.5" fill="#8a929c"/>' +
    '<rect x="28" y="74" width="104" height="8" rx="4" fill="url(#pc-dark)"/>' +
    '<path d="M36 78h88l-6 28H42z" fill="url(#pc-paper)" stroke="#c3c9d1"/>',
  officejet:
    '<rect x="62" y="4" width="56" height="14" rx="1" fill="url(#pc-paper)" stroke="#c3c9d1"/>' +
    '<path d="M38 28L50 12H128L138 28z" fill="url(#pc-dark)"/>' +
    '<rect x="16" y="26" width="128" height="16" rx="5" fill="url(#pc-dark)"/>' +
    '<rect x="16" y="40" width="128" height="62" rx="8" fill="url(#pc-body)" stroke="#b5bcc6"/>' +
    '<rect x="26" y="49" width="38" height="18" rx="3" fill="#23272e"/><rect class="screen" x="29" y="52" width="32" height="12" rx="2"/>' +
    '<rect x="36" y="78" width="88" height="7" rx="3.5" fill="url(#pc-dark)"/>' +
    '<path d="M44 82h72l5 15H39z" fill="url(#pc-paper)" stroke="#c3c9d1"/>' +
    '<path d="M17 96h126" stroke="#aab2bc"/>',
  laserjet:
    '<rect x="22" y="12" width="116" height="94" rx="8" fill="url(#pc-body)" stroke="#b5bcc6"/>' +
    '<path d="M22 20a8 8 0 0 1 8-8h100a8 8 0 0 1 8 8v14H22z" fill="url(#pc-dark)"/>' +
    '<path d="M38 18h84l-6 11H44z" fill="#16191d"/><rect x="50" y="22" width="60" height="5" rx="1" fill="url(#pc-paper)"/>' +
    '<rect x="30" y="42" width="42" height="18" rx="4" fill="#23272e"/><rect class="screen" x="33" y="45" width="36" height="12" rx="2"/>' +
    '<circle cx="126" cy="51" r="3.5" fill="#8a929c"/>' +
    '<path d="M23 72h114M23 84h114" stroke="#aab2bc"/>' +
    '<rect x="64" y="92" width="32" height="5" rx="2.5" fill="#8a929c"/>',
  deskjet:
    '<path d="M46 6h68l4 48H42z" fill="url(#pc-paper)" stroke="#c3c9d1"/>' +
    '<rect x="14" y="48" width="132" height="46" rx="16" fill="url(#pc-body)" stroke="#b5bcc6"/>' +
    '<rect x="22" y="51" width="116" height="8" rx="4" fill="#fff" opacity="0.6"/>' +
    '<rect x="102" y="62" width="30" height="8" rx="4" fill="#23272e"/><rect class="screen" x="104" y="64" width="26" height="4" rx="2"/>' +
    '<rect x="34" y="76" width="92" height="7" rx="3.5" fill="url(#pc-dark)"/>' +
    '<path d="M42 80h76l8 22H34z" fill="url(#pc-paper)" stroke="#c3c9d1"/>',
  smart_tank:
    '<rect x="16" y="24" width="128" height="16" rx="5" fill="url(#pc-dark)"/>' +
    '<rect x="16" y="38" width="128" height="64" rx="8" fill="url(#pc-body)" stroke="#b5bcc6"/>' +
    '<rect x="22" y="46" width="30" height="48" rx="4" fill="#dde1e6" stroke="#b5bcc6"/>' +
    '<rect x="25" y="50" width="5" height="40" rx="1.5" fill="#fff"/><rect x="25" y="62" width="5" height="28" rx="1.5" fill="#2b2f36"/>' +
    '<rect x="32" y="50" width="5" height="40" rx="1.5" fill="#fff"/><rect x="32" y="66" width="5" height="24" rx="1.5" fill="#00a6d6"/>' +
    '<rect x="39" y="50" width="5" height="40" rx="1.5" fill="#fff"/><rect x="39" y="58" width="5" height="32" rx="1.5" fill="#d6197c"/>' +
    '<rect x="46" y="50" width="4" height="40" rx="1.5" fill="#fff"/><rect x="46" y="70" width="4" height="20" rx="1.5" fill="#f5c400"/>' +
    '<rect x="98" y="46" width="38" height="14" rx="4" fill="#23272e"/><rect class="screen" x="101" y="49" width="32" height="8" rx="2"/>' +
    '<rect x="60" y="76" width="72" height="7" rx="3.5" fill="url(#pc-dark)"/>' +
    '<path d="M66 80h60l4 16H62z" fill="url(#pc-paper)" stroke="#c3c9d1"/>',
  // Brother: compact mono laser (HL / DCP-L / MFC-L) and inkjet all-in-one with a dark scanner lid (MFC-J / DCP-J).
  brother_laser:
    '<rect x="24" y="16" width="112" height="88" rx="6" fill="url(#pc-body)" stroke="#b5bcc6"/>' +
    '<path d="M24 22a6 6 0 0 1 6-6h100a6 6 0 0 1 6 6v18H24z" fill="url(#pc-dark)"/>' +
    '<path d="M40 22h64l-4 12H44z" fill="#16191d"/><rect x="50" y="25" width="44" height="4" rx="1" fill="url(#pc-paper)"/>' +
    '<rect x="110" y="24" width="20" height="10" rx="3" fill="#23272e"/><rect class="screen" x="112" y="26" width="16" height="6" rx="1.5"/>' +
    '<path d="M25 58h110" stroke="#aab2bc"/><rect x="30" y="66" width="100" height="26" rx="3" fill="#e9ecf0" stroke="#c3c9d1"/>' +
    '<rect x="66" y="76" width="28" height="4" rx="2" fill="#8a929c"/>',
  brother_inkjet:
    '<rect x="18" y="20" width="124" height="18" rx="5" fill="url(#pc-dark)"/>' +
    '<rect x="18" y="36" width="124" height="66" rx="8" fill="url(#pc-body)" stroke="#b5bcc6"/>' +
    '<path d="M22 42h40l-4 16H26z" fill="#23272e"/><rect class="screen" x="28" y="45" width="28" height="10" rx="2"/>' +
    '<rect x="34" y="72" width="92" height="7" rx="3.5" fill="url(#pc-dark)"/>' +
    '<path d="M42 76h76l4 18H38z" fill="url(#pc-paper)" stroke="#c3c9d1"/>' +
    '<path d="M19 96h122" stroke="#aab2bc"/>',
  // Epson: EcoTank with its ink tanks on the front right, and a compact dark Expression / WorkForce inkjet.
  ecotank:
    '<rect x="14" y="22" width="132" height="16" rx="5" fill="url(#pc-dark)"/>' +
    '<rect x="14" y="36" width="104" height="66" rx="7" fill="url(#pc-body)" stroke="#b5bcc6"/>' +
    '<rect x="116" y="36" width="30" height="66" rx="6" fill="#dde1e6" stroke="#b5bcc6"/>' +
    '<rect x="120" y="44" width="5" height="50" rx="1.5" fill="#fff"/><rect x="120" y="56" width="5" height="38" rx="1.5" fill="#2b2f36"/>' +
    '<rect x="126" y="44" width="5" height="50" rx="1.5" fill="#fff"/><rect x="126" y="62" width="5" height="32" rx="1.5" fill="#00a6d6"/>' +
    '<rect x="132" y="44" width="5" height="50" rx="1.5" fill="#fff"/><rect x="132" y="52" width="5" height="42" rx="1.5" fill="#d6197c"/>' +
    '<rect x="138" y="44" width="4" height="50" rx="1.5" fill="#fff"/><rect x="138" y="68" width="4" height="26" rx="1.5" fill="#f5c400"/>' +
    '<rect x="22" y="44" width="34" height="12" rx="3" fill="#23272e"/><rect class="screen" x="25" y="47" width="28" height="6" rx="1.5"/>' +
    '<rect x="26" y="74" width="80" height="7" rx="3.5" fill="url(#pc-dark)"/>' +
    '<path d="M32 78h68l4 18H28z" fill="url(#pc-paper)" stroke="#c3c9d1"/>',
  epson_inkjet:
    '<rect x="54" y="18" width="52" height="16" rx="1" fill="url(#pc-paper)" stroke="#c3c9d1"/>' +
    '<rect x="16" y="30" width="128" height="62" rx="9" fill="url(#pc-dark)"/>' +
    '<rect x="16" y="30" width="128" height="10" rx="5" fill="#626a76"/>' +
    '<path d="M24 48h44l-3 14H27z" fill="#16191d"/><rect class="screen" x="29" y="51" width="34" height="8" rx="2"/>' +
    '<circle cx="128" cy="55" r="3.5" fill="#8a929c"/>' +
    '<rect x="34" y="74" width="92" height="7" rx="3.5" fill="#16191d"/>' +
    '<path d="M42 78h76l6 26H36z" fill="url(#pc-paper)" stroke="#c3c9d1"/>',
  // Canon: low PIXMA / MAXIFY inkjet, MegaTank (PIXMA G) with its front tanks, and an i-SENSYS / imageCLASS laser.
  pixma:
    '<rect x="14" y="40" width="132" height="54" rx="12" fill="url(#pc-dark)"/>' +
    '<rect x="20" y="43" width="120" height="7" rx="3.5" fill="#6b7380" opacity="0.7"/>' +
    '<rect x="100" y="56" width="32" height="12" rx="3" fill="#16191d"/><rect class="screen" x="103" y="59" width="26" height="6" rx="1.5"/>' +
    '<rect x="30" y="74" width="100" height="7" rx="3.5" fill="#16191d"/>' +
    '<path d="M38 78h84l8 24H30z" fill="url(#pc-paper)" stroke="#c3c9d1"/>',
  megatank:
    '<rect x="14" y="30" width="132" height="16" rx="5" fill="url(#pc-dark)"/>' +
    '<rect x="14" y="44" width="132" height="58" rx="8" fill="#3a4049"/>' +
    '<rect x="20" y="52" width="30" height="42" rx="4" fill="#5b636e"/>' +
    '<rect x="23" y="56" width="5" height="34" rx="1.5" fill="#cfd5dc"/><rect x="23" y="66" width="5" height="24" rx="1.5" fill="#1c1f24"/>' +
    '<rect x="30" y="56" width="5" height="34" rx="1.5" fill="#cfd5dc"/><rect x="30" y="70" width="5" height="20" rx="1.5" fill="#00a6d6"/>' +
    '<rect x="37" y="56" width="5" height="34" rx="1.5" fill="#cfd5dc"/><rect x="37" y="62" width="5" height="28" rx="1.5" fill="#d6197c"/>' +
    '<rect x="44" y="56" width="4" height="34" rx="1.5" fill="#cfd5dc"/><rect x="44" y="74" width="4" height="16" rx="1.5" fill="#f5c400"/>' +
    '<rect x="100" y="52" width="36" height="12" rx="3" fill="#16191d"/><rect class="screen" x="103" y="55" width="30" height="6" rx="1.5"/>' +
    '<rect x="62" y="76" width="72" height="7" rx="3.5" fill="#16191d"/>' +
    '<path d="M68 80h60l4 16H64z" fill="url(#pc-paper)" stroke="#c3c9d1"/>',
  canon_laser:
    '<rect x="22" y="14" width="116" height="92" rx="7" fill="url(#pc-body)" stroke="#b5bcc6"/>' +
    '<path d="M36 20h88l-8 16H44z" fill="url(#pc-dark)"/><rect x="54" y="24" width="52" height="5" rx="1" fill="url(#pc-paper)"/>' +
    '<rect x="30" y="44" width="26" height="14" rx="3" fill="#23272e"/><rect class="screen" x="33" y="47" width="20" height="8" rx="1.5"/>' +
    '<rect x="64" y="46" width="66" height="10" rx="5" fill="#e3e7ec"/>' +
    '<path d="M23 66h114" stroke="#aab2bc"/><rect x="28" y="72" width="104" height="28" rx="3" fill="#e9ecf0" stroke="#c3c9d1"/>' +
    '<rect x="64" y="84" width="32" height="4" rx="2" fill="#8a929c"/>',
};

var HP_PICTURES = ['auto', 'officejet', 'laserjet', 'deskjet', 'smart_tank', 'brother_laser', 'brother_inkjet', 'ecotank', 'epson_inkjet',
  'pixma', 'megatank', 'canon_laser', 'generic'];

function hpIsHpDevice(device) {
  var maker = String(device?.manufacturer || '').toLowerCase();
  var model = `${device?.model || ''} ${device?.name || ''}`.toLowerCase().trim();
  return /\bhp\b|hewlett/.test(maker) || /^hp\b/.test(model);
}

// Picture matching a device: the drawing of its HP range, or the generic printer for the other brands.
function hpPictureFor(device, kind) {
  var model = `${device?.model || ''} ${device?.name || ''}`.toLowerCase();
  var brand = hpBrandOf(device);
  if (brand === 'brother') return /\b(mfc|dcp)-?j|inkjet/.test(model) ? 'brother_inkjet' : 'brother_laser';
  if (brand === 'epson') return /ecotank|\b(et|l)-?\d{3,5}/.test(model) ? 'ecotank' : 'epson_inkjet';
  if (brand === 'canon') {
    if (/megatank|\bg\d{3,4}\b/.test(model)) return 'megatank';
    return /i-sensys|imageclass|imagerunner|\b(lbp|mf)\s?\d|laser/.test(model) ? 'canon_laser' : 'pixma';
  }
  if (kind !== 'hp' && brand !== 'hp') return 'generic';
  if (/laserjet|neverstop/.test(model)) return 'laserjet';
  if (/smart tank|ink tank/.test(model)) return 'smart_tank';
  if (/deskjet|envy|tango/.test(model)) return 'deskjet';
  return 'officejet';
}

const JOB_PHASES = new Set(["printing", "preparing", "paused", "attention", "stopping"]);

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---------------------------------------------------------------------------
// Printer picture: a drawn enclosed printer, animated by its phase
// ---------------------------------------------------------------------------

// Status badge of the picture (bottom right), per phase.
const BADGES = {
  paused: `<svg viewBox="0 0 24 24"><path d="M8 6.5h2.6v11H8zM13.4 6.5H16v11h-2.6z" fill="#fff"/></svg>`,
  attention: `<svg viewBox="0 0 24 24"><path d="M8 6.5h2.6v11H8zM13.4 6.5H16v11h-2.6z" fill="#fff"/></svg>`,
  finished: `<svg viewBox="0 0 24 24"><path class="check" d="M6.5 12.5l3.6 3.6 7.4-8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  failed: `<svg viewBox="0 0 24 24"><path d="M10.6 5.5h2.8v8.5h-2.8zM10.6 15.8h2.8v2.7h-2.8z" fill="#fff"/></svg>`,
  error: `<svg viewBox="0 0 24 24"><path d="M10.6 5.5h2.8v8.5h-2.8zM10.6 15.8h2.8v2.7h-2.8z" fill="#fff"/></svg>`,
};

// The printer in a 80 × 80 box: frame, glass door, gantry with its toolhead, a spool, the bed and the part being
// printed, as high as the progress. Printing: the toolhead sweeps across, the spool turns and the top layer glows;
// preparing: heat rises from the bed and the nozzle glows; paused: the toolhead is parked; finished: the part is
// complete and sparkles.
const printerSvg = (phase, pct, filament) => {
  const job = JOB_PHASES.has(phase);
  const h = phase === "finished" ? 24 : job ? Math.round(2 + (22 * clamp(pct ?? 0, 0, 100)) / 100) : 0;
  const top = 56 - h;
  const lines = [];
  for (let y = 56 - 4; y > top + 1; y -= 4) lines.push(`<path d="M30 ${y}h20"/>`);
  const part = h
    ? `<g class="part"><rect x="30" y="${top}" width="20" height="${h}" rx="1.5" style="fill:${esc(filament)}"/><g class="lines">${lines.join("")}</g>${
        phase === "printing" ? `<rect class="layer" x="30" y="${top}" width="20" height="1.4" rx=".7"/>` : ""
      }</g>`
    : "";
  return `<svg class="printer" viewBox="0 0 80 80" aria-hidden="true">
    <rect class="frame" x="8" y="6" width="64" height="68" rx="7"/>
    <rect class="glass" x="13" y="12" width="54" height="52" rx="3.5"/>
    <g class="spool"><circle cx="22" cy="40" r="6"/><circle class="hub" cx="22" cy="40" r="2"/><path d="M22 34.5v3M22 42.5v3M16.5 40h3M24.5 40h3"/></g>
    <g class="heat"><path d="M31 54c2-2.5-2-5 0-7.5s-2-5 0-7.5"/><path d="M40 54c2-2.5-2-5 0-7.5s-2-5 0-7.5"/><path d="M49 54c2-2.5-2-5 0-7.5s-2-5 0-7.5"/></g>
    <rect class="bed" x="16" y="56" width="48" height="3" rx="1.2"/>
    ${part}
    <rect class="rail" x="13" y="18" width="54" height="2.6" rx="1"/>
    <g class="head"><rect class="carriage" x="34" y="16" width="12" height="10" rx="2"/><path class="nozzle" d="M38 26h4l-2 4z"/><circle class="tip" cx="40" cy="30.6" r="1.3"/></g>
    <g class="sparkles"><path d="M20 22l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z"/><path d="M58 30l.8 1.8 1.8.8-1.8.8-.8 1.8-.8-1.8-1.8-.8 1.8-.8z"/><path d="M56 46l.7 1.5 1.5.7-1.5.7-.7 1.5-.7-1.5-1.5-.7 1.5-.7z"/></g>
    <rect class="foot" x="14" y="73" width="52" height="2" rx="1"/>
  </svg>`;
};

// A filament spool seen from the front, in a 40 × 48 box: its two flanges, the core, and the filament wound between
// them, as thick as what is left (`level`, 0 to 1; 1 when the spool does not tell). The winding's lines run across
// the filament (they scroll on the spool in use while printing). `clip` names the clip path, unique in the card.
// An empty slot: the flanges and the core, the filament's place dashed.
const spoolSvg = (color, level, clip, colors = null) => {
  const flanges = `<rect class="flange" x="2" y="2" width="6" height="44" rx="2.5"/><rect class="flange" x="32" y="2" width="6" height="44" rx="2.5"/>`;
  const core = `<rect class="core" x="8" y="19" width="24" height="10"/>`;
  if (color === null) return `<svg class="spool-svg" viewBox="0 0 40 48" aria-hidden="true">${core}<rect class="ghost" x="9" y="5" width="22" height="38" rx="2"/>${flanges}</svg>`;
  const h = Math.round((12 + 28 * clamp(level, 0, 1)) * 10) / 10;
  const y = Math.round((24 - h / 2) * 10) / 10;
  const lines = [];
  for (let x = 6.5; x < 36; x += 3) lines.push(`M${x} ${y}v${h}`);
  return `<svg class="spool-svg" viewBox="0 0 40 48" aria-hidden="true"><defs><clipPath id="${clip}"><rect x="8" y="${y}" width="24" height="${h}"/></clipPath></defs>${core}${
    colors && colors.length > 1
      ? `<linearGradient id="${clip}-g">${colors.map((c, i) => `<stop offset="${Math.round((i * 1000) / colors.length) / 10}%" stop-color="${esc(c)}"/><stop offset="${Math.round(((i + 1) * 1000) / colors.length) / 10}%" stop-color="${esc(c)}"/>`).join("")}</linearGradient>`
      : ""
  }<g clip-path="url(#${clip})"><rect class="fil" x="8" y="${y}" width="24" height="${h}" style="fill:${colors && colors.length > 1 ? `url(#${clip}-g)` : esc(color)}"/><path class="wind" d="${lines.join("")}"/><rect class="shine" x="8" y="${y}" width="5" height="${h}"/></g><rect class="fil-edge" x="8" y="${y}" width="24" height="${h}"/>${flanges}</svg>`;
};

// Progress ring around the picture: the track, the progress arc, and the moving highlight of the phase.
const ringSvg = (pct) => {
  const v = clamp(pct ?? 0, 0, 100);
  return `<svg class="ring-svg" viewBox="0 0 100 100" aria-hidden="true"><circle class="track" cx="50" cy="50" r="45"/>${
    v > 0 ? `<circle class="val" cx="50" cy="50" r="45" pathLength="100" stroke-dasharray="${v} 100"/>` : ""
  }<circle class="fx" cx="50" cy="50" r="45" pathLength="100"/></svg>`;
};

const STYLES_3D = `
  .printer { overflow: visible; filter: drop-shadow(0 3px 6px rgba(0,0,0,.18)); }
  .ring .printer { width: 64%; height: 64%; }
  .printer .frame { fill: var(--pc-frame); stroke: var(--pc-frame-edge); stroke-width: 1; }
  .printer .glass { fill: var(--pc-glass); }
  .printer .rail, .printer .bed, .printer .foot { fill: var(--pc-metal); }
  .printer .carriage { fill: var(--pc-accent); }
  .printer .nozzle { fill: var(--pc-metal-light); }
  .printer .tip { fill: #ff9f43; opacity: 0; }
  .printer .spool circle { fill: none; stroke: var(--pc-filament, var(--pc-accent)); stroke-width: 2.4; }
  .printer .spool .hub { fill: var(--pc-metal-light); stroke: none; }
  .printer .spool path { stroke: var(--pc-metal-light); stroke-width: 1; fill: none; }
  .printer .lines path { stroke: rgba(255,255,255,.22); stroke-width: .8; fill: none; }
  .printer .layer { fill: #fff; opacity: .75; }
  .printer .heat path { fill: none; stroke: #ff9f43; stroke-width: 1.8; stroke-linecap: round; opacity: 0; }
  .printer .sparkles path { fill: var(--pc-ok); opacity: 0; }
  .printer .head, .printer .spool, .printer .heat path, .printer .sparkles path, .printer .layer { transform-box: fill-box; transform-origin: center; }
  .anim-printing .head { animation: pc-traverse 3s ease-in-out infinite; }
  .anim-printing .tip { animation: pc-blink .5s ease-in-out infinite; }
  .anim-printing .spool { animation: pc-spin 3s linear infinite; }
  .anim-printing .layer { animation: pc-blink 1.5s ease-in-out infinite; }
  .anim-printing .ring-svg .fx { opacity: .55; stroke: #fff; stroke-dasharray: 5 95; animation: pc-spin 3s linear infinite; }
  /* Preparing (heating, levelling): heat rises from the bed, the nozzle glows and the ring spins. */
  .anim-preparing .heat path { animation: pc-rise 1.5s ease-in infinite; }
  .anim-preparing .heat path:nth-child(2) { animation-delay: .5s; }
  .anim-preparing .heat path:nth-child(3) { animation-delay: 1s; }
  .anim-preparing .tip { animation: pc-glow 1.5s ease-in-out infinite alternate; }
  .anim-preparing .ring-svg .fx { opacity: 1; stroke-dasharray: 22 78; animation: pc-spin 1.5s linear infinite; }
  /* Paused: the toolhead waits parked at the side, the progress arc and the badge breathe. */
  .anim-paused .head, .ph-attention .head { transform: translateX(16px); }
  .anim-paused .ring-svg .val { animation: pc-fade 3s ease-in-out infinite; }
  .anim-paused .pbadge { animation: pc-pop .35s cubic-bezier(.3,1.6,.6,1) both, pc-breathe 3s ease-in-out .4s infinite; }
  /* Finished: the part sparkles. Error: the badge blinks. */
  .ph-finished .sparkles path { animation: pc-twinkle 1.5s ease-in-out infinite; }
  .ph-finished .sparkles path:nth-child(2) { animation-delay: .5s; }
  .ph-finished .sparkles path:nth-child(3) { animation-delay: 1s; }
  :is(.ph-error, .ph-failed) .pbadge { animation: pc-pop .35s cubic-bezier(.3,1.6,.6,1) both, pc-blink 1s ease-in-out .4s infinite; }
  :is(.ph-offline, .ph-idle, .ph-unknown, .ph-cancelled) .printer { opacity: .85; }
  @keyframes pc-traverse { 0%, 100% { transform: translateX(-12px); } 50% { transform: translateX(12px); } }
  @keyframes pc-spin { to { transform: rotate(360deg); } }
  @keyframes pc-blink { 0%, 100% { opacity: 1; } 50% { opacity: .25; } }
  @keyframes pc-glow { from { opacity: .2; } to { opacity: 1; } }
  @keyframes pc-fade { 0%, 100% { opacity: 1; } 50% { opacity: .4; } }
  @keyframes pc-rise { 0% { opacity: 0; transform: translateY(3px); } 30% { opacity: .85; } 100% { opacity: 0; transform: translateY(-10px); } }
  @keyframes pc-twinkle { 0%, 100% { opacity: 0; transform: scale(.4) rotate(0); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }
  @keyframes pc-pop { from { transform: scale(0); } to { transform: scale(1); } }
  @keyframes pc-breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(.86); } }
  @keyframes pc-draw { from { stroke-dashoffset: 20; } to { stroke-dashoffset: 0; } }
`;

return { HP_ART, HP_ART_DEFS, hpPictureFor, printerSvg, STYLES_3D };
})();
/* jscpd:ignore-end */
