// ── Visual editor: the simple options, in three sections, and what detection finds ─────────────────
// Home Assistant's own form (ha-form). `rooms`, `areas`, `exclude_areas` and `room_order` are lists and objects: YAML only (README),
// kept untouched when the form changes the rest. Under the form, the rooms as the panel lists them (their picture and
// how many tiles each), and how to customize them from the panel itself.

const WP_EDIT_DEVICES = ["auto", "nspanel-86", "x1i", "x2i", "x2i-portrait", "nspanel-120"];
const WP_DEVICE_LABELS = { "nspanel-86": "NSPanel Pro 86", x1i: "Shelly Wall Display X1i", x2i: "Shelly Wall Display X2i", "x2i-portrait": "Shelly Wall Display X2i (portrait)", "nspanel-120": "NSPanel Pro 120" };

class WallPanelCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = { ...config };
    this._draw();
  }
  set hass(hass) {
    this._hass = hass;
    this._draw();
  }
  _schema() {
    const lang = wpLang(this._hass, this._config);
    const t = (k) => wpT(lang, k);
    const opts = (list) => ({ select: { mode: "dropdown", options: list.map(([value, label]) => ({ value, label })) } });
    const rooms = this._hass ? wpRooms(this._hass, this._config) : [];
    const section = (name, icon, schema, expanded = false) => ({ type: "expandable", name: "", flatten: true, title: t(`ed_sec_${name}`), icon, expanded, schema });
    return [
      section(
        "screen",
        "mdi:tablet-dashboard",
        [
          { name: "title", selector: { text: {} } },
          { name: "device", selector: opts(WP_EDIT_DEVICES.map((v) => [v, v === "auto" ? t("auto") : WP_DEVICE_LABELS[v]])) },
          { name: "navigation", selector: opts(["auto", "bottom", "left", "hidden"].map((v) => [v, t(v)])) },
          { name: "start_room", selector: opts([["home", t("home")], ...rooms.map((r) => [r.id, r.name])]) },
          { name: "text_size", selector: opts([["normal", t("size_normal")], ["large", t("size_large")]]) },
          { name: "height", selector: { text: {} } },
        ],
        true,
      ),
      section("rooms", "mdi:floor-plan", [
        { name: "hero", selector: opts([["auto", t("auto")], ["none", t("none")]]) },
        { name: "show_empty_areas", selector: { boolean: {} } },
      ]),
      section("panel", "mdi:monitor-shimmer", [
        { name: "idle_return", selector: { number: { min: 0, max: 3600, step: 10, mode: "box", unit_of_measurement: "s" } } },
        { name: "screensaver", selector: opts([["night", t("saver_night")], ["always", t("saver_always")], ["off", t("saver_off")]]) },
        { name: "kiosk", selector: { boolean: {} } },
        { name: "pixel_shift", selector: { boolean: {} } },
      ]),
      section("look", "mdi:palette-outline", [
        { name: "illustration_theme", selector: opts([["auto", t("follow_theme")], ["day", t("day")], ["night", t("night")]]) },
        { name: "animations", selector: { boolean: {} } },
        { name: "language", selector: opts([["auto", t("auto")], ...Object.keys(WP_I18N).map((l) => [l, l])]) },
      ]),
    ];
  }
  // Every field of the form, its sections opened.
  _fields() {
    return this._schema().flatMap((s) => (s.type === "expandable" ? s.schema : [s]));
  }
  _draw() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (e) => this._changed(e.detail.value));
      this.appendChild(this._form);
      this._found = document.createElement("div");
      this.appendChild(this._found);
    }
    const lang = wpLang(this._hass, this._config);
    const nav = this._config.navigation;
    this._form.hass = this._hass;
    this._form.schema = this._schema();
    this._form.computeLabel = (s) => (s.name ? wpT(lang, `ed_${s.name}`) : s.title);
    // Detection is read again when the registries, the language or the configuration change, not on every state, and
    // once the language's texts are in (scripts/i18n-split.mjs fills them in place after a first render in English).
    const h = this._hass;
    const key = [h.entities, h.devices, h.areas, lang, Object.keys(WP_I18N[lang] || {}).length, this._config];
    if (!this._foundKey || key.some((k, i) => k !== this._foundKey[i])) {
      this._foundKey = key;
      const found = wpEditorFound(h, lang, this._config);
      if (this._found.innerHTML !== found) this._found.innerHTML = found;
    }
    this._form.data = {
      ...WP_DEFAULTS,
      ...this._config,
      navigation: typeof nav === "string" ? nav : "auto",
      hero: this._config.hero === false || this._config.hero === "none" ? "none" : "auto",
      illustration_theme: this._config.illustration_theme || "auto",
      language: this._config.language || "auto",
      screensaver: this._config.screensaver === false ? "off" : this._config.screensaver || "night",
    };
  }
  _changed(value) {
    const next = { ...this._config };
    for (const [k, v] of Object.entries(value)) {
      if (!this._fields().some((s) => s.name === k)) continue;
      if (k === "navigation" && typeof this._config.navigation === "object" && v === "auto") continue;
      if (k === "hero") next.hero = v === "none" ? false : "auto";
      else if (k === "screensaver") next.screensaver = v === "off" ? false : v;
      else if ((k === "illustration_theme" || k === "language") && v === "auto") delete next[k];
      else if (v === "" || v == null) delete next[k];
      else next[k] = v;
    }
    // Defaults stay out of the YAML.
    for (const [k, v] of Object.entries(WP_DEFAULTS)) if (next[k] === v) delete next[k];
    this._config = next;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: next }, bubbles: true, composed: true }));
  }
}
// What detection finds, under the form: each room with its picture and its tiles (hidden ones apart), the areas left
// out, the per-room options already set (YAML only), and where to change them on the panel.
const wpEditorFound = (hass, lang, config) => {
  if (!hass) return "";
  const rooms = wpRooms(hass, config);
  const row = (r) => {
    const d = wpRoomData(hass, r, config);
    const kinds = [...new Set(d.tiles.map((t) => t.kind))].slice(0, 6).map((k) => wpIc(WP_KIND_ICONS[k] || "mdi:circle-small")).join("");
    return `<li><ha-icon icon="${wpEsc(r.icon)}"></ha-icon><span><b>${wpEsc(r.name)}</b><small>${wpEsc(`${wpTypeLabel(lang, r.type)} · ${wpT(lang, "room_line", { n: d.tiles.length, h: d.hidden })}`)}</small></span><i>${kinds}</i></li>`;
  };
  const left = Object.values(hass.areas || {}).filter((a) => !rooms.some((r) => r.id === a.area_id));
  const set = config.rooms && Object.keys(config.rooms).length ? `<pre>${wpEsc(wpYaml(config.rooms))}</pre>` : "";
  return `<style>.wpf{margin-top:16px;font-size:14px;color:var(--primary-text-color)}.wpf h3{font-size:14px;font-weight:500;margin:0 0 6px}.wpf ul{list-style:none;margin:0;padding:0;border:1px solid var(--divider-color);border-radius:12px}.wpf li{display:flex;align-items:center;gap:10px;padding:8px 12px}.wpf li+li{border-top:1px solid var(--divider-color)}.wpf li>span{flex:1;display:flex;flex-direction:column;min-width:0}.wpf small{color:var(--secondary-text-color)}.wpf i{display:flex;gap:2px;color:var(--secondary-text-color);--mdc-icon-size:18px}.wpf p{color:var(--secondary-text-color);margin:8px 0 0;font-size:13px}.wpf pre{font-size:12px;background:var(--secondary-background-color);padding:8px;border-radius:8px;overflow:auto}</style>
<div class="wpf"><h3>${wpEsc(wpT(lang, "ed_found", { r: rooms.length }))}</h3><ul>${rooms.map(row).join("")}</ul>${
    left.length ? `<p>${wpEsc(wpT(lang, "left_out"))}: ${wpEsc(left.map((a) => a.name || a.area_id).join(", "))}</p>` : ""
  }${set}<p>${wpEsc(wpT(lang, "setup_hint"))}</p></div>`;
};
const WP_KIND_ICONS = {
  light: "mdi:lightbulb-outline",
  cover: "mdi:window-shutter",
  climate: "mdi:thermostat",
  fan: "mdi:fan",
  media_player: "mdi:television",
  lock: "mdi:lock-outline",
  alarm_control_panel: "mdi:shield-home-outline",
  appliance: "mdi:washing-machine",
  plug: "mdi:power-socket-eu",
  switch: "mdi:toggle-switch-variant",
  water_heater: "mdi:water-boiler",
  humidifier: "mdi:air-humidifier",
  vacuum: "mdi:robot-vacuum",
  lawn_mower: "mdi:robot-mower",
  ev_charger: "mdi:ev-station",
  pump: "mdi:pump",
  printer: "mdi:printer",
  mailbox: "mdi:mailbox-outline",
  camera: "mdi:cctv",
  contact: "mdi:door",
  motion: "mdi:motion-sensor",
  leak: "mdi:water-alert",
  safety: "mdi:smoke-detector-variant",
  scene: "mdi:palette",
};
if (!customElements.get(`${WP_TAG}-editor`)) customElements.define(`${WP_TAG}-editor`, WallPanelCardEditor);
