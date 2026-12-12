// ha-* charter: no filled button. A button is an outline on a see-through face; the main action and the active one
// get an accent outline, the icon in the accent colour.
import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "./load.mjs";

const css = load().WP_STYLES;
const rule = (sel) => css.match(new RegExp(`(?:^|[}\\s])${sel.replace(/[.()]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";

test("no filled button: transparent faces, outlined, 18 px radius for the text buttons, text sizes kept", () => {
  for (const sel of [".hact", ".gbtn", ".pc"]) {
    assert.match(rule(sel), /background: transparent/, sel);
    assert.match(rule(sel), /border: 1px solid color-mix/, sel);
    assert.match(rule(sel), /border-radius: 18px/, sel);
    assert.match(rule(sel), /font-weight: 500/, sel);
  }
  // Read from afar: the text keeps its size (15 px for the hero action, 14 px for the chips, 13 px in the popup grid).
  assert.match(rule(".hact"), /font-size: 15px/);
  assert.match(rule(".pc"), /font-size: 14px/);
  assert.match(rule(".gbtn"), /font-size: 13px/);
  for (const sel of [".gbtn.on", ".pc.on", ".seg button.on"]) {
    assert.doesNotMatch(rule(sel), /background: (?!transparent)/, sel);
    assert.match(rule(sel), /border-color: color-mix\(in srgb, var\(--acc\) 60%, transparent\)/, sel);
  }
  assert.match(rule(".hact"), /border: 1px solid color-mix\(in srgb, var\(--acc\) 60%, transparent\)/);
  assert.match(rule(".hact:hover, .gbtn:hover, .pc:hover, .seg button:hover"), /background: color-mix\(in srgb, var\(--acc\) 8%, transparent\)/);
});

test("room tabs: no filled pill, the active one underlined", () => {
  assert.doesNotMatch(rule(".ni.on"), /background: (?!none)/);
  assert.match(rule(".ni.on"), /box-shadow: inset 0 -2px 0 var\(--acc\)/);
});
