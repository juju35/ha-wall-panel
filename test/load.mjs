// Evaluates src/ in a sandbox (the order scripts/build.mjs concatenates it), with minimal DOM stand-ins, and returns
// the names the tests need. No dependency, no browser.
import vm from "node:vm";
import { PARTS, picturesBody } from "../scripts/build.mjs";
import { sourceOf } from "../scripts/bundle.mjs";
import { sources } from "./source.mjs";

const read = (name) => sources[`${name}.js`] ?? sourceOf(name);
const NAMES = [
  "WP_I18N", "wpLang", "wpT", "wpNum", "wpLayoutFor", "wpNavFor", "wpRooms", "wpRoomData", "wpKind", "wpCleanName", "wpRoomAlerts",
  "wpPickHero", "wpHeroView", "wpTileView", "wpTapAction", "wpApplyEdit", "wpPatchLovelace", "wpYaml", "wpDashboardPath", "wpSceneFor",
  "wpBanner", "wpTileHtml", "wpWatched", "wpAreaEntities", "wpSaverOn", "wpHeroHtml", "wpDetailHtml", "wpEditHtml", "wpNavHtml", "wpPicture", "wpPicHtml", "wpSubtype", "wpGuessRoomType", "wpApplyRoomEdit", "WP_STYLES", "customElements",
];

export const load = () => {
  const registry = new Map();
  class HTMLElement {
    constructor() {
      this.style = { setProperty() {} };
    }
  }
  const sandbox = {
    HTMLElement,
    CustomEvent: class {
      constructor(type, init = {}) {
        this.type = type;
        this.detail = init.detail;
      }
    },
    console: { info() {}, warn() {} },
    customElements: { get: (t) => registry.get(t), define: (t, c) => registry.set(t, c) },
    document: { createElement: () => ({}) },
    Intl,
  };
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);
  // The pictures chunk, given beforehand as the screenshot harness does (no file to fetch here).
  sandbox.__WP_PICTURES__ = new Function("deps", picturesBody());
  const code = PARTS.map(read).join("\n");
  return vm.runInContext(`${code}\n({ ${NAMES.join(", ")} })`, ctx);
};
