// ── Kinds and pictures ───────────────────────────────────────────────────────
// What a device is (its sub-type: a floor lamp, a coffee machine on a plug, a dishwasher…), from the tables of the
// ha-* cards copied in wp-kinds.js; and the pictures, drawn by ha-wall-panel.pictures.js (src/pictures/), a file of
// its own loaded the first time one is wanted.

// The appliance kinds of ha-smart-appliance-card, from the device's words (its own detection reads each integration's
// keys; here the names are enough to pick a picture).
const WP_APPLIANCE_KINDS = [
  ["washer_dryer", /washer.?dryer|lavante.?s[eé]chante|waschtrockner|lavasecadora|lavasciuga/],
  ["dryer", /dryer|s[eè]che.?linge|trockner|secadora|asciugatrice|droger|tumble/],
  ["dishwasher", /dish.?wash|lave.?vaisselle|sp[uü]lmaschine|geschirrsp|lavavajillas|lavastoviglie|vaatwas/],
  ["washer", /wash(ing)?.?machine|washer|lave.?linge|waschmaschine|lavadora|lavatrice|wasmachine|laundry/],
  ["microwave", /micro.?wave|micro.?ondes?|mikrowelle|microondas|microonde/],
  ["oven", /\boven\b|\bfour\b|backofen|horno|forno|\boven/],
  ["hob", /\bhob\b|cooktop|plaque|kochfeld|placa|piano cottura|kookplaat/],
  ["hood", /\bhood\b|hotte|dunstabzug|campana|cappa|afzuigkap/],
  ["coffee_maker", /coffee|caf[eé]|espresso|kaffee|koffie|kaffe/],
  ["wine_cooler", /wine|cave [aà] vin|weink[uü]hl|vinoteca|cantinetta|wijnklimaat/],
  ["freezer", /freez|cong[eé]la|gefrier|congelador|congelatore|vriezer/],
  ["fridge", /fridge|frigo|r[eé]frig[eé]rat|refrigerator|k[uü]hlschrank|nevera|frigorifero|koelkast/],
];
const wpApplianceKind = (text) => WP_APPLIANCE_KINDS.find(([, re]) => re.test(text.toLowerCase()))?.[0] || "washer";

const WP_PUMP_RE = /\b(pump|pompe|pumpe|bomba|pompa)\b/i;
const WP_SUMP_RE = /sump|relevage|puisard|vide.?cave|tauchpumpe|achique|sommersa|dompel/i;
const wpPumpKind = (text) => (WP_SUMP_RE.test(text) ? "sump" : /industr/i.test(text) ? "industrial" : "surface");
const WP_PRINTER_3D = new Set(["octoprint", "moonraker", "bambu_lab", "prusalink", "creality", "elegoo", "anycubic_cloud", "flashforge"]);


// ── Pictures, loaded on demand ──
// The chunk is an ES module next to this file whose default export takes the helpers it shares with the card and
// returns { wpPicture }. Until it is in, wpPicture gives null (the hero keeps its ring, the popup its plain head) and
// every panel on the page redraws once it arrives. A page given the chunk beforehand (__WP_PICTURES__, the
// screenshot harness and the tests) uses it at once.
const WP_PANELS = new Set();
let wpPics = null;
let wpPicsLoad = null;
const wpPicDeps = () => ({ WP_KINDS, rcEsc, wpAvailable, wpTime, coverSvg, SCENE_STYLE, WP_COVER_SCENE, wpApplianceKind, WP_PUMP_RE, wpPumpKind, WP_PRINTER_3D });
const wpBundleUrl = () => {
  const re = /\/ha-wall-panel\.js(\?|$)/;
  try {
    const entries = performance.getEntriesByType("resource");
    for (let i = entries.length - 1; i >= 0; i--) if (re.test(entries[i].name)) return entries[i].name;
    for (const s of document.querySelectorAll("script[src]")) if (re.test(s.src)) return s.src;
  } catch (_err) {
    /* no DOM */
  }
  return null;
};
const wpPicturesReady = (factory) => {
  wpPics = factory(wpPicDeps());
  for (const card of WP_PANELS) card._picturesIn?.();
};
// A miss (no address for the card's file yet, a failed download) is tried again a minute later, not until the page reloads.
const WP_PICS_RETRY_MS = 60000;
const wpPicsRetry = () => setTimeout(() => {
  wpPicsLoad = null;
}, WP_PICS_RETRY_MS);
const wpLoadPictures = () => {
  if (wpPics || wpPicsLoad) return;
  if (typeof globalThis.__WP_PICTURES__ === "function") {
    wpPicsLoad = Promise.resolve();
    wpPicturesReady(globalThis.__WP_PICTURES__);
    return;
  }
  const url = wpBundleUrl();
  if (!url) {
    wpPicsLoad = Promise.resolve();
    wpPicsRetry();
    return;
  }
  wpPicsLoad = import(new URL(`ha-wall-panel.pictures.js?v=${WP_VERSION}`, url).href).then(
    (m) => wpPicturesReady(m.default),
    (err) => {
      console.warn(`wall-panel-card: pictures not loaded (${err?.message ?? err}), icons shown`);
      wpPicsRetry();
    },
  );
};
const wpPicture = (hass, t, opts) => {
  if (!wpPics) {
    wpLoadPictures();
    if (!wpPics) return null;
  }
  return wpPics.wpPicture(hass, t, opts);
};
const wpPicSrc = (doc) => `data:image/svg+xml,${encodeURIComponent(doc)}`;

// The picture as an <img> (decorative: the words around it say what it shows).
const wpPicHtml = (pic, cls = "pic") =>
  pic ? `<img class="${cls} k-${pic.kind}${pic.hang ? " hang" : ""}" src="${wpPicSrc(pic.doc)}" alt="" aria-hidden="true" draggable="false">` : "";
