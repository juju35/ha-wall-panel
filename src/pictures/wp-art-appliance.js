// ── Household appliances (ha-smart-appliance-card) ──
// Copied from ha-smart-appliance-card src/appliance-profiles.js (HC_ART, HC_ART_OPEN), src/shadow-dom-patching.js (picture styles) — the repos stay independent: keep it in step by hand, never import across repos.
// Wrapped in its own scope, so its names never meet the card's. Left out of the duplication check: copies, by design.
/* jscpd:ignore-start */
const WP_ART_APPLIANCE = (() => {
const hcEsc = rcEsc;

var HC_ART = {
  washer: '<svg viewBox="0 0 80 94" aria-hidden="true">' +
    '<defs><linearGradient id="hc-wb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e2e6eb"/></linearGradient>' +
    '<linearGradient id="hc-wr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dfe4ea"/><stop offset="1" stop-color="#97a2ae"/></linearGradient>' +
    '<radialGradient id="hc-wg" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#9edbff"/><stop offset=".55" stop-color="#3b8fe0"/><stop offset="1" stop-color="#1c4c97"/></radialGradient>' +
    '<clipPath id="hc-wc"><circle cx="40" cy="55" r="17"/></clipPath></defs><g class="shake">' +
    '<rect x="10" y="88" width="9" height="4" rx="1.5" fill="#8f9aa6"/><rect x="61" y="88" width="9" height="4" rx="1.5" fill="#8f9aa6"/>' +
    '<rect x="4" y="2" width="72" height="87" rx="9" fill="url(#hc-wb)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<path d="M4.6 21H75.4" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<rect x="10" y="8" width="17" height="8" rx="2" fill="#fff" stroke="#c3cad2"/><path d="M13 12h11" stroke="#c3cad2" stroke-linecap="round"/>' +
    '<rect x="33" y="8.5" width="17" height="7" rx="2" fill="#1d2632"/><rect class="led" x="35.5" y="11" width="9" height="2" rx="1"/>' +
    '<circle cx="64" cy="12" r="5.2" fill="#fff" stroke="#aeb7c2" stroke-width="1.2"/><path d="M64 12V8.6" stroke="#7d8894" stroke-width="1.4" stroke-linecap="round"/>' +
    '<circle cx="40" cy="55" r="25" fill="url(#hc-wr)"/><circle cx="40" cy="55" r="21" fill="#eef2f6"/><circle cx="40" cy="55" r="17" fill="url(#hc-wg)"/>' +
    '<g clip-path="url(#hc-wc)"><path class="wave" d="M14 58q6.5-4 13 0t13 0 13 0 13 0V80H14Z" fill="#7fd0ff" opacity=".55"/>' +
      '<g class="drum"><circle cx="33" cy="61" r="5.5" fill="#ff8a65" opacity=".9"/><circle cx="46" cy="63" r="4.5" fill="#fff59d" opacity=".9"/>' +
      '<circle cx="41" cy="47" r="3.5" fill="#ffffff" opacity=".55"/><circle cx="31" cy="50" r="3" fill="#80cbc4" opacity=".9"/><circle cx="40" cy="55" r="12" fill="none" stroke="#fff" stroke-opacity=".25" stroke-dasharray="2 4"/></g></g>' +
    '<g class="bubbles"><circle cx="34" cy="62" r="1.6"/><circle cx="44" cy="64" r="1.2"/><circle cx="39" cy="60" r="1"/></g>' +
    '<path d="M28 44a16 16 0 0 1 12-6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>' +
    '<rect x="62.5" y="50" width="3" height="10" rx="1.5" fill="#aeb7c2"/></g></svg>',
  dishwasher: '<svg viewBox="0 0 80 94" aria-hidden="true">' +
    '<defs><linearGradient id="hc-db" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7f8fa"/><stop offset=".6" stop-color="#e3e7ec"/><stop offset="1" stop-color="#cfd5dc"/></linearGradient>' +
    '<linearGradient id="hc-dp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#36404d"/><stop offset="1" stop-color="#1b222b"/></linearGradient>' +
    '<linearGradient id="hc-dh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset="1" stop-color="#9aa5b1"/></linearGradient>' +
    '<radialGradient id="hc-df" cx=".5" cy=".5" r=".5"><stop offset="0" class="floor-c" stop-opacity=".55"/><stop offset="1" class="floor-c" stop-opacity="0"/></radialGradient></defs>' +
    '<ellipse class="floor" cx="40" cy="90" rx="30" ry="4" fill="url(#hc-df)"/>' +
    '<g class="steam" fill="none" stroke="#b0bec5" stroke-width="2.2" stroke-linecap="round">' +
      '<path d="M26 0q-3-4 0-8t0-8"/><path d="M40 0q-3-4 0-8t0-8"/><path d="M54 0q-3-4 0-8t0-8"/></g>' +
    '<rect x="4" y="2" width="72" height="86" rx="7" fill="url(#hc-db)" stroke="#bac2cb" stroke-width="1.2"/>' +
    '<path d="M11 2h58a7 7 0 0 1 7 7v9H4V9a7 7 0 0 1 7-7Z" fill="url(#hc-dp)"/>' +
    '<rect x="10" y="7.5" width="16" height="6" rx="2" fill="#0d1218"/><rect class="led" x="12" y="9.5" width="8" height="2" rx="1"/>' +
    '<circle cx="45" cy="10.5" r="1.6" fill="#7d8894"/><circle cx="52" cy="10.5" r="1.6" fill="#7d8894"/><circle cx="59" cy="10.5" r="1.6" fill="#7d8894"/><circle cx="67" cy="10.5" r="2.2" fill="none" stroke="#9aa5b1" stroke-width="1.2"/>' +
    '<rect x="14" y="23" width="52" height="5" rx="2.5" fill="url(#hc-dh)" stroke="#9aa5b1" stroke-width=".8"/>' +
    '<rect x="10" y="33" width="60" height="44" rx="4" fill="none" stroke="#fff" stroke-opacity=".75"/>' +
    '<path d="M18 36l20 38M30 36l20 38" stroke="#fff" stroke-width="5" stroke-opacity=".22" stroke-linecap="round"/>' +
    '<g class="drops" fill="#64b5f6"><circle cx="24" cy="50" r="1.4"/><circle cx="40" cy="44" r="1.4"/><circle cx="56" cy="50" r="1.4"/>' +
      '<circle cx="32" cy="62" r="1.2"/><circle cx="48" cy="62" r="1.2"/></g>' +
    '<rect x="4.6" y="80" width="70.8" height="7.4" rx="0" fill="#c3cad2" opacity=".6"/></svg>',
  // Tumble dryer: the laundry tumbles in the warm drum while heat rises.
  dryer: '<svg viewBox="0 0 80 94" aria-hidden="true"><defs><linearGradient id="hc-yb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/>' +
    '<stop offset="1" stop-color="#e2e6eb"/></linearGradient><linearGradient id="hc-yr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dfe4ea"/>' +
    '<stop offset="1" stop-color="#97a2ae"/></linearGradient><radialGradient id="hc-yg" cx=".4" cy=".32" r=".8"><stop offset="0" stop-color="#ffe0b2"/>' +
    '<stop offset=".55" stop-color="#ff9e40"/><stop offset="1" stop-color="#a24b0c"/></radialGradient><clipPath id="hc-yc"><circle cx="40" cy="55" r="17"/>' +
    '</clipPath></defs><g class="shake"><rect x="10" y="88" width="9" height="4" rx="1.5" fill="#8f9aa6"/>' +
    '<rect x="61" y="88" width="9" height="4" rx="1.5" fill="#8f9aa6"/>' +
    '<rect x="4" y="2" width="72" height="87" rx="9" fill="url(#hc-yb)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<path d="M4.6 21H75.4" stroke="#c3cad2" stroke-width="1.2"/><circle cx="16" cy="12" r="5.2" fill="#fff" stroke="#aeb7c2" stroke-width="1.2"/>' +
    '<path d="M16 12l2.6-2.2" stroke="#7d8894" stroke-width="1.4" stroke-linecap="round"/>' +
    '<rect x="30" y="8.5" width="20" height="7" rx="2" fill="#1d2632"/><rect class="led" x="32.5" y="11" width="10" height="2" rx="1"/>' +
    '<circle cx="58" cy="12" r="1.8" fill="#aeb7c2"/><circle cx="65" cy="12" r="1.8" fill="#aeb7c2"/><circle cx="72" cy="12" r="1.8" fill="#aeb7c2"/>' +
    '<circle cx="40" cy="55" r="25" fill="url(#hc-yr)"/><circle cx="40" cy="55" r="21" fill="#eef2f6"/><circle cx="40" cy="55" r="17" fill="url(#hc-yg)"/>' +
    '<g clip-path="url(#hc-yc)"><g class="tumble">' +
    '<rect x="28" y="56" width="12" height="7" rx="3.5" fill="#ff8a65" opacity=".9" transform="rotate(-18 34 59)"/>' +
    '<rect x="40" y="58" width="11" height="6" rx="3" fill="#fff59d" opacity=".9" transform="rotate(14 45 61)"/>' +
    '<rect x="34" y="46" width="10" height="6" rx="3" fill="#80cbc4" opacity=".9" transform="rotate(8 39 49)"/></g>' +
    '<g class="heat" fill="none" stroke="#fff3e0" stroke-width="1.4" stroke-linecap="round" opacity=".8"><path d="M33 66q-2-3 0-6t0-6"/>' +
    '<path d="M40 66q-2-3 0-6t0-6"/><path d="M47 66q-2-3 0-6t0-6"/></g></g>' +
    '<path d="M28 44a16 16 0 0 1 12-6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>' +
    '<rect x="62.5" y="50" width="3" height="10" rx="1.5" fill="#aeb7c2"/><rect x="26" y="83" width="28" height="3" rx="1.5" fill="#d5dbe2"/></g></svg>',
  // Washer-dryer: half wash water, half warm air in the porthole.
  washer_dryer: '<svg viewBox="0 0 80 94" aria-hidden="true"><defs><linearGradient id="hc-xb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/>' +
    '<stop offset="1" stop-color="#e2e6eb"/></linearGradient><linearGradient id="hc-xr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dfe4ea"/>' +
    '<stop offset="1" stop-color="#97a2ae"/></linearGradient><linearGradient id="hc-xg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9edbff"/>' +
    '<stop offset=".48" stop-color="#3b8fe0"/><stop offset=".52" stop-color="#e8873a"/><stop offset="1" stop-color="#a24b0c"/></linearGradient>' +
    '<clipPath id="hc-xc"><circle cx="40" cy="55" r="17"/></clipPath></defs><g class="shake">' +
    '<rect x="10" y="88" width="9" height="4" rx="1.5" fill="#8f9aa6"/><rect x="61" y="88" width="9" height="4" rx="1.5" fill="#8f9aa6"/>' +
    '<rect x="4" y="2" width="72" height="87" rx="9" fill="url(#hc-xb)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<path d="M4.6 21H75.4" stroke="#c3cad2" stroke-width="1.2"/><circle cx="16" cy="12" r="5.2" fill="#fff" stroke="#aeb7c2" stroke-width="1.2"/>' +
    '<path d="M16 12l2.6-2.2" stroke="#7d8894" stroke-width="1.4" stroke-linecap="round"/>' +
    '<rect x="30" y="8.5" width="20" height="7" rx="2" fill="#1d2632"/><rect class="led" x="32.5" y="11" width="10" height="2" rx="1"/>' +
    '<circle cx="58" cy="12" r="1.8" fill="#aeb7c2"/><circle cx="65" cy="12" r="1.8" fill="#aeb7c2"/><circle cx="72" cy="12" r="1.8" fill="#aeb7c2"/>' +
    '<path d="M53 9.5l2 3h-4Z M59 9.5q2 2 0 4" fill="none" stroke="#7d8894" stroke-width=".9"/><circle cx="40" cy="55" r="25" fill="url(#hc-xr)"/>' +
    '<circle cx="40" cy="55" r="21" fill="#eef2f6"/><circle cx="40" cy="55" r="17" fill="url(#hc-xg)"/><g clip-path="url(#hc-xc)"><g class="drum">' +
    '<circle cx="33" cy="61" r="5.5" fill="#ff8a65" opacity=".9"/><circle cx="46" cy="63" r="4.5" fill="#fff59d" opacity=".9"/>' +
    '<circle cx="31" cy="50" r="3" fill="#80cbc4" opacity=".9"/>' +
    '<circle cx="40" cy="55" r="12" fill="none" stroke="#fff" stroke-opacity=".25" stroke-dasharray="2 4"/></g>' +
    '<g class="heat" fill="none" stroke="#fff3e0" stroke-width="1.4" stroke-linecap="round" opacity=".8"><path d="M36 66q-2-3 0-6t0-6"/>' +
    '<path d="M43 66q-2-3 0-6t0-6"/><path d="M50 66q-2-3 0-6t0-6"/></g></g>' +
    '<path d="M28 44a16 16 0 0 1 12-6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>' +
    '<rect x="62.5" y="50" width="3" height="10" rx="1.5" fill="#aeb7c2"/></g></svg>',
  // Oven: the cavity glows, the fan turns and heat shimmers over the dish.
  oven: '<svg viewBox="0 0 80 94" aria-hidden="true"><defs><linearGradient id="hc-ob" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7f8fa"/>' +
    '<stop offset=".6" stop-color="#e3e7ec"/><stop offset="1" stop-color="#cfd5dc"/></linearGradient>' +
    '<linearGradient id="hc-op" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#36404d"/><stop offset="1" stop-color="#1b222b"/></linearGradient>' +
    '<linearGradient id="hc-ow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a323c"/><stop offset="1" stop-color="#11161c"/></linearGradient>' +
    '<radialGradient id="hc-og" cx=".5" cy=".55" r=".65"><stop offset="0" stop-color="#ffcc80"/><stop offset=".6" stop-color="#ff8f00" stop-opacity=".75"/>' +
    '<stop offset="1" stop-color="#ff6f00" stop-opacity="0"/></radialGradient><clipPath id="hc-oc"><rect x="12" y="34" width="56" height="44" rx="4"/>' +
    '</clipPath></defs><rect x="4" y="4" width="72" height="84" rx="7" fill="url(#hc-ob)" stroke="#bac2cb" stroke-width="1.2"/>' +
    '<path d="M11 4h58a7 7 0 0 1 7 7v9H4v-9a7 7 0 0 1 7-7Z" fill="url(#hc-op)"/>' +
    '<circle cx="14" cy="12" r="3.6" fill="#55606d" stroke="#9aa5b1" stroke-width=".8"/>' +
    '<circle cx="66" cy="12" r="3.6" fill="#55606d" stroke="#9aa5b1" stroke-width=".8"/><rect x="29" y="8.5" width="22" height="7" rx="2" fill="#0d1218"/>' +
    '<rect class="led" x="31.5" y="11" width="12" height="2" rx="1"/>' +
    '<rect x="14" y="24" width="52" height="4.5" rx="2.25" fill="#d5dbe2" stroke="#9aa5b1" stroke-width=".8"/>' +
    '<rect x="12" y="34" width="56" height="44" rx="4" fill="url(#hc-ow)"/><g clip-path="url(#hc-oc)">' +
    '<rect class="ovglow" x="12" y="34" width="56" height="44" fill="url(#hc-og)"/><g class="fan" opacity=".35" fill="#cfd6de">' +
    '<path d="M40 52l-2-7a2 2 0 0 1 4 0Z"/><path d="M40 52l7 2a2 2 0 0 1 0 4Z" transform="rotate(-90 40 56)"/><path d="M40 56l2 7a2 2 0 0 1-4 0Z"/>' +
    '<path d="M40 56l-7-2a2 2 0 0 1 0-4Z" transform="rotate(-90 40 52)"/></g><path d="M14 64h52" stroke="#7d8894" stroke-width="1"/>' +
    '<ellipse cx="40" cy="62" rx="12" ry="3" fill="#8d6e63"/><path d="M30 62q10-9 20 0" fill="#bf8a5a"/>' +
    '<g class="heat" fill="none" stroke="#fff3e0" stroke-width="1.4" stroke-linecap="round" opacity=".8"><path d="M33 58q-2-3 0-6t0-6"/>' +
    '<path d="M40 58q-2-3 0-6t0-6"/><path d="M47 58q-2-3 0-6t0-6"/></g></g>' +
    '<path d="M15 38l9 12" stroke="#fff" stroke-width="3" stroke-opacity=".12" stroke-linecap="round"/>' +
    '<rect x="8" y="82" width="64" height="3" rx="1.5" fill="#c3cad2" opacity=".7"/></svg>',
  // Coffee machine: coffee pours from the spout into the cup, which fills and steams.
  coffee_maker: '<svg viewBox="0 0 80 94" aria-hidden="true"><defs><linearGradient id="hc-cb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a4350"/>' +
    '<stop offset=".5" stop-color="#4b5563"/><stop offset="1" stop-color="#2a313b"/></linearGradient>' +
    '<linearGradient id="hc-cs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfd6de"/><stop offset=".5" stop-color="#f4f6f8"/>' +
    '<stop offset="1" stop-color="#aab4bf"/></linearGradient></defs>' +
    '<g class="steam" fill="none" stroke="#b0bec5" stroke-width="1.8" stroke-linecap="round"><path d="M35 62q-2-3 0-6t0-6"/><path d="M40 62q-2-3 0-6t0-6"/>' +
    '<path d="M45 62q-2-3 0-6t0-6"/></g><rect x="12" y="4" width="56" height="84" rx="9" fill="url(#hc-cb)" stroke="#232a33" stroke-width="1"/>' +
    '<rect x="18" y="10" width="44" height="16" rx="3" fill="#0d1218"/><rect class="led" x="22" y="16" width="16" height="2.4" rx="1.2"/>' +
    '<circle cx="48" cy="18" r="2" fill="#7d8894"/><circle cx="55" cy="18" r="2" fill="#7d8894"/>' +
    '<rect x="18" y="30" width="44" height="46" rx="4" fill="#1b222b"/><rect x="30" y="32" width="20" height="8" rx="2" fill="url(#hc-cs)"/>' +
    '<rect x="34" y="40" width="3" height="4" rx="1" fill="#aab4bf"/><rect x="43" y="40" width="3" height="4" rx="1" fill="#aab4bf"/>' +
    '<g class="pour" stroke="#8d5a3b" stroke-width="1.6" stroke-linecap="round"><path d="M35.5 44V66"/><path d="M44.5 44V66"/></g>' +
    '<path d="M29 63h22l-2 11a3 3 0 0 1-3 2.5H34a3 3 0 0 1-3-2.5Z" fill="#fff" stroke="#cfd6de"/>' +
    '<path d="M51 66h2.5a3 3 0 0 1 0 6H50" fill="none" stroke="#fff" stroke-width="1.6"/>' +
    '<rect class="cupfill" x="32" y="73" width="16" height="3" rx="1" fill="#6d4c41"/><rect x="20" y="77" width="40" height="4" rx="2" fill="url(#hc-cs)"/>' +
    '<path d="M22 6h8" stroke="#fff" stroke-opacity=".25" stroke-width="2" stroke-linecap="round"/></svg>',
  // Cooker hood: air is drawn up the chimney and the lights fall on the hob.
  hood: '<svg viewBox="0 0 80 94" aria-hidden="true"><defs><linearGradient id="hc-hb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#aab4bf"/>' +
    '<stop offset=".45" stop-color="#f4f6f8"/><stop offset="1" stop-color="#9aa5b1"/></linearGradient>' +
    '<linearGradient id="hc-hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="floor-c" stop-opacity=".5"/>' +
    '<stop offset="1" class="floor-c" stop-opacity="0"/></linearGradient></defs>' +
    '<g class="air" fill="none" stroke="#b0bec5" stroke-width="1.8" stroke-linecap="round"><path d="M33 34v-10"/><path d="M40 36v-12"/>' +
    '<path d="M47 34v-10"/></g><rect x="29" y="2" width="22" height="36" rx="1.5" fill="url(#hc-hb)" stroke="#9aa5b1" stroke-width="1"/>' +
    '<path d="M29 38h22l23 16H6Z" fill="url(#hc-hb)" stroke="#9aa5b1" stroke-width="1" stroke-linejoin="round"/>' +
    '<rect x="6" y="54" width="68" height="5" rx="1" fill="#cfd6de" stroke="#9aa5b1" stroke-width="1"/>' +
    '<rect x="12" y="55.5" width="6" height="2" rx="1" fill="#1d2632"/><rect class="led" x="13" y="56" width="4" height="1" rx=".5"/>' +
    '<circle cx="62" cy="56.5" r="1.1" fill="#7d8894"/><circle cx="67" cy="56.5" r="1.1" fill="#7d8894"/>' +
    '<path class="beam" d="M16 59h48l8 24H8Z" fill="url(#hc-hl)"/><rect x="4" y="84" width="72" height="5" rx="1.5" fill="#55606d"/><g fill="#1b222b">' +
    '<ellipse cx="22" cy="84" rx="9" ry="1.4"/><ellipse cx="58" cy="84" rx="9" ry="1.4"/></g>' +
    '<path d="M24 82q-2-3 0-5M56 82q-2-3 0-5" class="smoke" fill="none" stroke="#b0bec5" stroke-width="1.2" stroke-linecap="round"/></svg>',
  // Fridge-freezer: frost sparkles and cold air flows under the door while super mode runs.
  fridge: '<svg viewBox="0 0 80 94" aria-hidden="true"><defs><linearGradient id="hc-fb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3e7ec"/>' +
    '<stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#d5dbe2"/></linearGradient></defs>' +
    '<g class="cold" fill="none" stroke="#81d4fa" stroke-width="1.6" stroke-linecap="round"><path d="M18 91q4-3 8 0t8 0"/><path d="M38 91q4-3 8 0t8 0"/>' +
    '</g><rect x="14" y="2" width="52" height="86" rx="6" fill="url(#hc-fb)" stroke="#bac2cb" stroke-width="1.2"/>' +
    '<path d="M14.6 54H65.4" stroke="#bac2cb" stroke-width="1.2"/><rect x="20" y="16" width="3" height="28" rx="1.5" fill="#aab4bf"/>' +
    '<rect x="20" y="60" width="3" height="20" rx="1.5" fill="#aab4bf"/><rect x="36" y="10" width="20" height="10" rx="2.5" fill="#1d2632"/>' +
    '<rect class="led" x="39" y="14" width="10" height="2" rx="1"/><g class="frost" fill="#4fc3f7">' +
    '<path d="M46 34l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9Z"/><path d="M56 42l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7Z"/>' +
    '<path d="M50 68l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9Z"/></g>' +
    '<path d="M28 6v42" stroke="#fff" stroke-width="4" stroke-opacity=".6" stroke-linecap="round"/>' +
    '<rect x="17" y="88" width="7" height="3" rx="1.2" fill="#8f9aa6"/><rect x="56" y="88" width="7" height="3" rx="1.2" fill="#8f9aa6"/></svg>',
  // Hob: two cooking zones glow and heat rises from them.
  hob: '<svg viewBox="0 0 80 94" aria-hidden="true"><defs><linearGradient id="hc-kb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a323c"/>' +
    '<stop offset="1" stop-color="#11161c"/></linearGradient><radialGradient id="hc-kz" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff7043"/>' +
    '<stop offset=".7" stop-color="#e64a19" stop-opacity=".7"/><stop offset="1" stop-color="#bf360c" stop-opacity="0"/></radialGradient></defs>' +
    '<rect x="6" y="64" width="68" height="20" rx="3" fill="#cfd6de" stroke="#9aa5b1"/><rect x="10" y="84" width="60" height="6" fill="#aab4bf"/>' +
    '<path d="M14 30h52l10 34H4Z" fill="url(#hc-kb)" stroke="#55606d" stroke-width="1" stroke-linejoin="round"/>' +
    '<g fill="none" stroke="#55606d" stroke-width="1.2"><ellipse cx="25" cy="39" rx="8" ry="3.6"/><ellipse cx="53" cy="39" rx="8" ry="3.6"/>' +
    '<ellipse cx="22" cy="54" rx="11" ry="5"/><ellipse cx="57" cy="54" rx="10" ry="4.6"/></g><g class="zones">' +
    '<ellipse cx="22" cy="54" rx="11" ry="5" fill="url(#hc-kz)"/><ellipse cx="53" cy="39" rx="8" ry="3.6" fill="url(#hc-kz)"/></g>' +
    '<path d="M30 60h20" stroke="#7d8894" stroke-width="1.4" stroke-linecap="round"/><rect class="led" x="36" y="59" width="8" height="2" rx="1"/>' +
    '<g class="heat" fill="none" stroke="#ffccbc" stroke-width="1.3" stroke-linecap="round" opacity=".8"><path d="M18 48q-2-3 0-6t0-6"/>' +
    '<path d="M24 48q-2-3 0-6t0-6"/><path d="M53 34q-2-3 0-6t0-6"/></g>' +
    '<path d="M16 32h20" stroke="#fff" stroke-opacity=".18" stroke-width="2" stroke-linecap="round"/></svg>',
  // Microwave: the inside lights up warm, the bowl turns on the plate and steams.
  microwave: '<svg viewBox="0 0 80 94" aria-hidden="true"><defs><linearGradient id="hc-mb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7f8fa"/>' +
    '<stop offset="1" stop-color="#cfd5dc"/></linearGradient><radialGradient id="hc-mg" cx=".5" cy=".62" r=".75"><stop offset="0" stop-color="#fffbea"/>' +
    '<stop offset=".55" stop-color="#fff0c2"/><stop offset="1" stop-color="#ffd27a"/></radialGradient>' +
    '<pattern id="hc-mm" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".45" fill="#8a6a2a" opacity=".12"/></pattern>' +
    '<clipPath id="hc-mc"><rect x="9" y="27" width="46" height="40" rx="3"/></clipPath></defs>' +
    '<rect x="4" y="22" width="72" height="50" rx="6" fill="url(#hc-mb)" stroke="#bac2cb" stroke-width="1.2"/>' +
    '<rect x="9" y="27" width="46" height="40" rx="3" fill="#1b222b"/><g clip-path="url(#hc-mc)">' +
    '<rect class="mwlight" x="9" y="27" width="46" height="40" fill="url(#hc-mg)"/>' +
    '<g class="waves" fill="none" stroke="#e0a83a" stroke-width="1" stroke-linecap="round"><path d="M14 34q2 2 0 4t0 4"/><path d="M50 34q2 2 0 4t0 4"/></g>' +
    '<ellipse cx="32" cy="61" rx="17" ry="3.6" fill="#e9edf1" stroke="#c4ccd5" stroke-width=".8"/>' +
    '<ellipse class="mark" cx="32" cy="61" rx="2" ry=".7" fill="#aab4bf"/><g class="food">' +
    '<path d="M24 53.5h16q-.6 6.5-8 6.5t-8-6.5z" fill="#fff" stroke="#d3d9e0" stroke-width=".6"/>' +
    '<ellipse cx="32" cy="53.5" rx="8" ry="1.7" fill="#ff8a65"/>' +
    '<path d="M26.5 56.5q5.5 1.6 11 0" stroke="#4fc3f7" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>' +
    '<g class="heat" fill="none" stroke="#d9a441" stroke-width="1.2" stroke-linecap="round"><path d="M29 49q-1.6-2.2 0-4.4t0-4.4"/>' +
    '<path d="M32.5 48q-1.6-2.2 0-4.4t0-4.4"/><path d="M36 49q-1.6-2.2 0-4.4t0-4.4"/></g><rect x="9" y="27" width="46" height="40" fill="url(#hc-mm)"/>' +
    '<path d="M12 30l12 17" stroke="#fff" stroke-opacity=".16" stroke-width="3.5" stroke-linecap="round"/></g>' +
    '<rect x="9" y="27" width="46" height="40" rx="3" fill="none" stroke="#9aa5b1" stroke-width="1"/>' +
    '<rect x="60" y="28" width="11" height="6" rx="1.5" fill="#1d2632"/><rect class="led" x="61.5" y="30" width="6" height="2" rx="1"/>' +
    '<circle cx="65.5" cy="44" r="4" fill="#fff" stroke="#aeb7c2" stroke-width="1.2"/>' +
    '<path d="M65.5 44l1.8-2" stroke="#7d8894" stroke-width="1" stroke-linecap="round"/><g fill="#aeb7c2"><circle cx="62" cy="54" r="1.4"/>' +
    '<circle cx="66" cy="54" r="1.4"/><circle cx="70" cy="54" r="1.4"/><circle cx="62" cy="59" r="1.4"/><circle cx="66" cy="59" r="1.4"/>' +
    '<circle cx="70" cy="59" r="1.4"/></g><rect x="10" y="72" width="8" height="3" rx="1" fill="#8f9aa6"/>' +
    '<rect x="62" y="72" width="8" height="3" rx="1" fill="#8f9aa6"/></svg>',
  // Freezer: frost sparkles and cold air flows while super freeze runs.
  freezer: '<svg viewBox="0 0 80 94" aria-hidden="true"><defs><linearGradient id="hc-zb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3e7ec"/>' +
    '<stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#d5dbe2"/></linearGradient></defs>' +
    '<g class="cold" fill="none" stroke="#81d4fa" stroke-width="1.6" stroke-linecap="round"><path d="M18 91q4-3 8 0t8 0"/><path d="M38 91q4-3 8 0t8 0"/>' +
    '</g><rect x="14" y="2" width="52" height="86" rx="6" fill="url(#hc-zb)" stroke="#bac2cb" stroke-width="1.2"/>' +
    '<rect x="20" y="20" width="3" height="40" rx="1.5" fill="#aab4bf"/><rect x="36" y="10" width="20" height="10" rx="2.5" fill="#1d2632"/>' +
    '<rect class="led" x="39" y="14" width="10" height="2" rx="1"/><g fill="#4fc3f7">' +
    '<path d="M46 28v12M40 34h12M42 30l8 8M50 30l-8 8" stroke="#4fc3f7" stroke-width="1.4" stroke-linecap="round" opacity=".55"/></g>' +
    '<g class="frost" fill="#4fc3f7"><path d="M56 48l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z"/>' +
    '<path d="M40 60l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9Z"/><path d="M54 72l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7Z"/></g>' +
    '<path d="M28 6v78" stroke="#fff" stroke-width="4" stroke-opacity=".6" stroke-linecap="round"/>' +
    '<rect x="17" y="88" width="7" height="3" rx="1.2" fill="#8f9aa6"/><rect x="56" y="88" width="7" height="3" rx="1.2" fill="#8f9aa6"/></svg>',
  // Wine cabinet: the soft inside light, tinted by the state.
  wine_cooler: '<svg viewBox="0 0 80 94" aria-hidden="true"><defs><linearGradient id="hc-vb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a313b"/>' +
    '<stop offset=".5" stop-color="#3a4350"/><stop offset="1" stop-color="#232a33"/></linearGradient>' +
    '<linearGradient id="hc-vl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="floor-c" stop-opacity=".45"/>' +
    '<stop offset="1" class="floor-c" stop-opacity=".05"/></linearGradient></defs>' +
    '<rect x="14" y="2" width="52" height="86" rx="6" fill="url(#hc-vb)" stroke="#1b222b"/>' +
    '<rect x="19" y="8" width="42" height="74" rx="3" fill="#11161c" stroke="#7d8894" stroke-width="1.2"/>' +
    '<rect class="beam" x="19" y="8" width="42" height="74" rx="3" fill="url(#hc-vl)"/><g stroke="#55606d" stroke-width="1">' +
    '<path d="M20 26h40M20 44h40M20 62h40"/></g><g fill="#7b1f2b"><circle cx="25" cy="20" r="3"/><circle cx="33" cy="20" r="3"/>' +
    '<circle cx="41" cy="20" r="3"/><circle cx="49" cy="20" r="3"/><circle cx="55" cy="20" r="3"/><circle cx="25" cy="38" r="3"/>' +
    '<circle cx="33" cy="38" r="3"/><circle cx="41" cy="38" r="3"/><circle cx="49" cy="38" r="3"/><circle cx="55" cy="38" r="3"/>' +
    '<circle cx="25" cy="56" r="3"/><circle cx="33" cy="56" r="3"/><circle cx="41" cy="56" r="3"/><circle cx="49" cy="56" r="3"/>' +
    '<circle cx="55" cy="56" r="3"/><circle cx="25" cy="74" r="3"/><circle cx="33" cy="74" r="3"/><circle cx="41" cy="74" r="3"/>' +
    '<circle cx="49" cy="74" r="3"/><circle cx="55" cy="74" r="3"/></g><g fill="#c9a227" opacity=".9"><circle cx="25" cy="20" r="1"/>' +
    '<circle cx="33" cy="20" r="1"/><circle cx="41" cy="20" r="1"/><circle cx="49" cy="20" r="1"/><circle cx="55" cy="20" r="1"/>' +
    '<circle cx="25" cy="38" r="1"/><circle cx="33" cy="38" r="1"/><circle cx="41" cy="38" r="1"/><circle cx="49" cy="38" r="1"/>' +
    '<circle cx="55" cy="38" r="1"/><circle cx="25" cy="56" r="1"/><circle cx="33" cy="56" r="1"/><circle cx="41" cy="56" r="1"/>' +
    '<circle cx="49" cy="56" r="1"/><circle cx="55" cy="56" r="1"/><circle cx="25" cy="74" r="1"/><circle cx="33" cy="74" r="1"/>' +
    '<circle cx="41" cy="74" r="1"/><circle cx="49" cy="74" r="1"/><circle cx="55" cy="74" r="1"/></g>' +
    '<rect class="led" x="34" y="84" width="12" height="1.6" rx=".8"/>' +
    '<path d="M24 10l12 70" stroke="#fff" stroke-opacity=".08" stroke-width="5" stroke-linecap="round"/>' +
    '<rect x="17" y="88" width="7" height="3" rx="1.2" fill="#55606d"/><rect x="56" y="88" width="7" height="3" rx="1.2" fill="#55606d"/></svg>',
  // LG Styler: the shirt sways in the steam.
  styler: '<svg viewBox="0 0 80 94" aria-hidden="true"><defs><linearGradient id="hc-sb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a4350"/>' +
    '<stop offset=".5" stop-color="#55606d"/><stop offset="1" stop-color="#2a313b"/></linearGradient>' +
    '<linearGradient id="hc-sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b222b" stop-opacity=".55"/>' +
    '<stop offset="1" stop-color="#11161c" stop-opacity=".75"/></linearGradient></defs>' +
    '<rect x="18" y="2" width="44" height="88" rx="5" fill="url(#hc-sb)" stroke="#1b222b"/>' +
    '<rect x="22" y="6" width="36" height="78" rx="3" fill="#cfd6de"/><g class="sway">' +
    '<path d="M40 14v4" stroke="#7d8894" stroke-width="1.4" stroke-linecap="round"/>' +
    '<path d="M29 24l11-6 11 6" fill="none" stroke="#7d8894" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M30 24l-4 10 5 2v32h18V36l5-2-4-10-6 3q-4 4-8 0Z" fill="#5c8fd6"/><path d="M40 27v41" stroke="#3f6fb3" stroke-width=".8"/></g>' +
    '<g class="steam" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"><path d="M32 82q-2-3 0-6t0-6"/><path d="M40 82q-2-3 0-6t0-6"/>' +
    '<path d="M48 82q-2-3 0-6t0-6"/></g><rect x="22" y="6" width="36" height="78" rx="3" fill="url(#hc-sg)"/>' +
    '<rect x="34" y="86" width="12" height="2" rx="1" fill="#11161c"/><rect class="led" x="36" y="86.4" width="8" height="1.2" rx=".6"/></svg>',
};

// Door open: the washer's porthole swung aside on the empty drum, the dishwasher's door lowered on its racks.
var HC_ART_OPEN = {
  washer: '<svg viewBox="0 0 80 94" aria-hidden="true">' +
    '<defs><linearGradient id="hc-wbo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e2e6eb"/></linearGradient>' +
    '<radialGradient id="hc-wd" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#cfd6de"/><stop offset=".7" stop-color="#8d98a5"/><stop offset="1" stop-color="#5d6874"/></radialGradient>' +
    '<linearGradient id="hc-wro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#97a2ae"/><stop offset="1" stop-color="#e3e8ee"/></linearGradient>' +
    '<linearGradient id="hc-wgo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f6fc0"/><stop offset="1" stop-color="#9edbff"/></linearGradient></defs>' +
    '<rect x="10" y="88" width="9" height="4" rx="1.5" fill="#8f9aa6"/><rect x="61" y="88" width="9" height="4" rx="1.5" fill="#8f9aa6"/>' +
    '<rect x="4" y="2" width="72" height="87" rx="9" fill="url(#hc-wbo)" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<path d="M4.6 21H75.4" stroke="#c3cad2" stroke-width="1.2"/>' +
    '<rect x="10" y="8" width="17" height="8" rx="2" fill="#fff" stroke="#c3cad2"/><path d="M13 12h11" stroke="#c3cad2" stroke-linecap="round"/>' +
    '<rect x="33" y="8.5" width="17" height="7" rx="2" fill="#1d2632"/><rect class="led" x="35.5" y="11" width="9" height="2" rx="1"/>' +
    '<circle cx="64" cy="12" r="5.2" fill="#fff" stroke="#aeb7c2" stroke-width="1.2"/><path d="M64 12V8.6" stroke="#7d8894" stroke-width="1.4" stroke-linecap="round"/>' +
    '<circle cx="40" cy="55" r="22" fill="#d5dbe2"/><circle cx="40" cy="55" r="19" fill="url(#hc-wd)"/>' +
    '<g fill="#5d6874" opacity=".55"><circle cx="40" cy="44" r="1"/><circle cx="31" cy="50" r="1"/><circle cx="49" cy="50" r="1"/><circle cx="34" cy="61" r="1"/><circle cx="46" cy="61" r="1"/><circle cx="40" cy="66" r="1"/></g>' +
    '<path d="M40 38l3 6h-6Z" fill="#aeb7c2"/>' +
    '<ellipse cx="11" cy="55" rx="8" ry="24" fill="url(#hc-wro)" stroke="#8f9aa6" stroke-width=".8"/>' +
    '<ellipse cx="11.5" cy="55" rx="5" ry="18" fill="url(#hc-wgo)" opacity=".85"/>' +
    '<path d="M9.5 42q-1.5 6 0 12" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>' +
    '<rect x="16.5" y="52" width="3" height="7" rx="1.5" fill="#aeb7c2"/></svg>',
  dishwasher: '<svg viewBox="0 0 80 94" aria-hidden="true">' +
    '<defs><linearGradient id="hc-dbo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7f8fa"/><stop offset=".6" stop-color="#e3e7ec"/><stop offset="1" stop-color="#cfd5dc"/></linearGradient>' +
    '<linearGradient id="hc-dpo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#36404d"/><stop offset="1" stop-color="#1b222b"/></linearGradient>' +
    '<linearGradient id="hc-dio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d8894"/><stop offset="1" stop-color="#b6bfc9"/></linearGradient>' +
    '<linearGradient id="hc-ddo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9d0d8"/><stop offset="1" stop-color="#eef1f4"/></linearGradient></defs>' +
    '<rect x="4" y="2" width="72" height="62" rx="7" fill="url(#hc-dbo)" stroke="#bac2cb" stroke-width="1.2"/>' +
    '<path d="M11 2h58a7 7 0 0 1 7 7v9H4V9a7 7 0 0 1 7-7Z" fill="url(#hc-dpo)"/>' +
    '<rect x="10" y="7.5" width="16" height="6" rx="2" fill="#0d1218"/><rect class="led" x="12" y="9.5" width="8" height="2" rx="1"/>' +
    '<circle cx="45" cy="10.5" r="1.6" fill="#7d8894"/><circle cx="52" cy="10.5" r="1.6" fill="#7d8894"/><circle cx="59" cy="10.5" r="1.6" fill="#7d8894"/><circle cx="67" cy="10.5" r="2.2" fill="none" stroke="#9aa5b1" stroke-width="1.2"/>' +
    '<rect x="9" y="20" width="62" height="44" fill="url(#hc-dio)"/>' +
    '<path d="M11 36h58M11 58h58" stroke="#e3e7ec" stroke-width="1.4"/>' +
    '<g fill="#ffffff" stroke="#b6bfc9" stroke-width=".6"><rect x="16" y="27" width="7" height="9" rx="2"/><rect x="27" y="27" width="7" height="9" rx="2"/><rect x="38" y="25" width="5" height="11" rx="2.5"/><rect x="47" y="27" width="7" height="9" rx="2"/><rect x="58" y="25" width="5" height="11" rx="2.5"/></g>' +
    '<g fill="#ffffff" stroke="#b6bfc9" stroke-width=".6"><ellipse cx="17" cy="49" rx="3" ry="9.5"/><ellipse cx="24" cy="49" rx="3" ry="9.5"/><ellipse cx="31" cy="49" rx="3" ry="9.5"/><ellipse cx="38" cy="49" rx="3" ry="9.5"/>' +
      '<ellipse cx="50" cy="51" rx="2.6" ry="7.5"/><ellipse cx="56" cy="51" rx="2.6" ry="7.5"/><ellipse cx="62" cy="51" rx="2.6" ry="7.5"/></g>' +
    '<path d="M4 64h72l3.5 22H.5Z" fill="url(#hc-ddo)" stroke="#bac2cb" stroke-width="1.2" stroke-linejoin="round"/>' +
    '<path d="M9 67h62l2.4 15H6.6Z" fill="#dfe4ea" stroke="#fff" stroke-opacity=".8"/>' +
    '<rect x="14" y="86.5" width="52" height="4" rx="2" fill="#aab4bf"/></svg>',
};
// Dryers open on the same empty drum as the washer.
HC_ART_OPEN.dryer = HC_ART_OPEN.washer;
HC_ART_OPEN.washer_dryer = HC_ART_OPEN.washer;

const STYLES = `
.picture { width: 72px; height: 84px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }.picture svg { width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 3px 6px rgba(0,0,0,0.18)); }.picture .led { fill: var(--hc-color); }.picture { position: relative; }.pbadge { position: absolute; right: -4px; bottom: 2px; width: 30%; aspect-ratio: 1; min-width: 20px; border-radius: 50%; display: grid; place-items: center; background: var(--hc-color); fill: #fff; box-shadow: 0 0 0 2px var(--card-background-color, #fff), 0 2px 6px rgba(0,0,0,0.25); animation: hc-pop 0.35s cubic-bezier(.3,1.6,.6,1) both; }.pbadge svg { width: 72%; height: 72%; filter: none; overflow: visible; }.st-pause .pbadge { animation: hc-pop 0.35s cubic-bezier(.3,1.6,.6,1) both, hc-breathe 2s ease-in-out 0.4s infinite; }.pbadge .hand-h, .pbadge .hand-m { transform-box: view-box; transform-origin: 12px 12px; }.st-delayedstart .pbadge .hand-m { animation: hc-spin 3s linear infinite; }.st-delayedstart .pbadge .hand-h { animation: hc-spin 36s linear infinite; }.pbadge .check { stroke-dasharray: 20; stroke-dashoffset: 0; animation: hc-draw 0.5s ease-out 0.2s both; }.picture .sparkles { position: absolute; inset: 0; width: 100%; height: 100%; fill: var(--hc-color); pointer-events: none; filter: none; }.sparkles path { transform-box: fill-box; transform-origin: center; animation: hc-twinkle 1.8s ease-in-out infinite; }.sparkles path:nth-child(2) { animation-delay: 0.6s; } .sparkles path:nth-child(3) { animation-delay: 1.2s; }.st-pause svg:not(.sparkles):first-child, .st-delayedstart svg:first-child { opacity: 0.85; }@keyframes hc-pop { from { transform: scale(0); } to { transform: scale(1); } }@keyframes hc-breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(0.88); } }@keyframes hc-draw { from { stroke-dashoffset: 20; } to { stroke-dashoffset: 0; } }@keyframes hc-twinkle { 0%, 100% { opacity: 0; transform: scale(0.4) rotate(0); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }.picture .floor { opacity: 0; transition: opacity 0.6s; } .picture .floor-c { stop-color: var(--hc-color); }.picture.running .floor { opacity: 1; }.picture .drum, .picture .wave { transform-box: view-box; }.picture .drum { transform-origin: 40px 55px; }.picture .shake, .picture .steam path, .picture .drops, .picture .bubbles { transform-box: view-box; }.picture .shake { transform-origin: 40px 92px; }.picture .steam path, .picture .drops, .picture .bubbles { opacity: 0; }.picture .bubbles { fill: #fff; }.picture.running .drum { animation: hc-spin 1.2s linear infinite; }.picture.running .wave { animation: hc-wave 0.8s ease-in-out infinite alternate; }.picture.running .shake { animation: hc-shake 0.3s ease-in-out infinite; }.picture.running .bubbles { animation: hc-rise 1.6s ease-in infinite; }.picture.running .led { animation: hc-blink 1.6s ease-in-out infinite; }.picture.running .floor { animation: hc-glow 2.2s ease-in-out infinite alternate; }.picture.running .steam path { animation: hc-steam 2.4s ease-out infinite; }.picture.running .steam path:nth-child(2) { animation-delay: 0.8s; }.picture.running .steam path:nth-child(3) { animation-delay: 1.6s; }.picture.running .drops { animation: hc-spray 1.1s ease-in-out infinite; }@keyframes hc-spin { to { transform: rotate(360deg); } }@keyframes hc-wave { from { transform: translateX(-6px); } to { transform: translateX(6px); } }@keyframes hc-shake { 0%, 100% { transform: translateX(0) rotate(0); } 25% { transform: translateX(-0.6px) rotate(-0.5deg); } 75% { transform: translateX(0.6px) rotate(0.5deg); } }@keyframes hc-rise { 0% { opacity: 0; transform: translateY(4px); } 30% { opacity: 0.8; } 100% { opacity: 0; transform: translateY(-14px); } }@keyframes hc-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }@keyframes hc-glow { from { opacity: 0.45; } to { opacity: 1; } }@keyframes hc-steam { 0% { opacity: 0; transform: translateY(2px); } 30% { opacity: 0.7; } 100% { opacity: 0; transform: translateY(-10px); } }@keyframes hc-spray { 0%, 100% { opacity: 0; transform: translateY(6px); } 40% { opacity: 0.85; } 70% { opacity: 0.5; transform: translateY(-4px); } }.picture .tumble, .picture .heat, .picture .fan, .picture .air, .picture .pour, .picture .frost path, .picture .cold, .picture .smoke { transform-box: view-box; }.picture .tumble { transform-origin: 40px 55px; } .picture .fan { transform-origin: 40px 54px; transform-box: view-box; }.picture .heat path, .picture .air path, .picture .cold, .picture .pour, .picture .smoke { opacity: 0; }.picture .ovglow { opacity: .15; transition: opacity .6s; } .picture .beam { opacity: 0; transition: opacity .6s; }.picture .frost path { opacity: .35; transform-box: fill-box; transform-origin: center; } .picture .cupfill { transform-box: fill-box; transform-origin: bottom; transform: scaleY(.4); }.picture.running .tumble { animation: hc-tumble 2.4s cubic-bezier(.45,0,.55,1) infinite; }.picture.running .heat path { animation: hc-steam 1.8s ease-out infinite; }.picture.running .heat path:nth-child(2) { animation-delay: .6s; } .picture.running .heat path:nth-child(3) { animation-delay: 1.2s; }.picture.running .ovglow { animation: hc-glow 1.8s ease-in-out infinite alternate; opacity: 1; }.picture.running .fan { animation: hc-spin 1.4s linear infinite; }.picture.running .pour { animation: hc-pour 1.2s ease-in-out infinite; } .picture.running .cupfill { animation: hc-fill 4s ease-in-out infinite; }.picture.running .air path { animation: hc-rise 1.4s ease-in infinite; }.picture.running .air path:nth-child(2) { animation-delay: .45s; } .picture.running .air path:nth-child(3) { animation-delay: .9s; }.picture.running .smoke { animation: hc-rise 1.6s ease-in infinite; }.picture.running .beam { opacity: 1; animation: hc-glow 2.2s ease-in-out infinite alternate; }.picture.running .frost path { animation: hc-twinkle 2s ease-in-out infinite; }.picture.running .frost path:nth-child(2) { animation-delay: .7s; } .picture.running .frost path:nth-child(3) { animation-delay: 1.4s; }.picture.running .cold { animation: hc-wave 1.6s ease-in-out infinite alternate, hc-glow 1.6s ease-in-out infinite alternate; opacity: .8; }@keyframes hc-tumble { 0% { transform: rotate(0); } 45% { transform: rotate(200deg); } 55% { transform: rotate(180deg); } 100% { transform: rotate(360deg); } }@keyframes hc-pour { 0%, 100% { opacity: 0; } 20%, 80% { opacity: 1; } }@keyframes hc-fill { 0% { transform: scaleY(.4); } 70%, 100% { transform: scaleY(3.4); } }.picture .zones { opacity: 0; transition: opacity .6s; } .picture .mwlight { opacity: 0; transition: opacity .6s; }.picture .food, .picture .mark, .picture .sway { transform-box: view-box; } .picture .food, .picture .mark { transform-origin: 32px 58px; } .picture .sway { transform-origin: 40px 16px; }.picture .waves path { opacity: 0; }.picture.running .zones { opacity: 1; animation: hc-glow 1.6s ease-in-out infinite alternate; }.picture.running .mwlight { opacity: 1; animation: hc-hum 2.4s ease-in-out infinite alternate; }.picture.running .food { animation: hc-orbit 4s linear infinite; } .picture.running .mark { animation: hc-mark 4s linear infinite; }.picture.running .waves path { animation: hc-zap 1.2s ease-in-out infinite; } .picture.running .waves path:nth-child(2) { animation-delay: .6s; }.picture.running .sway { animation: hc-sway 2.4s ease-in-out infinite; }@keyframes hc-orbit { 0.0% { transform: translate(0.00px, -1.10px) scale(0.950); } 8.33% { transform: translate(1.75px, -0.95px) scale(0.957); } 16.67% { transform: translate(3.03px, -0.55px) scale(0.975); } 25.0% { transform: translate(3.50px, -0.00px) scale(1.000); } 33.33% { transform: translate(3.03px, 0.55px) scale(1.025); } 41.67% { transform: translate(1.75px, 0.95px) scale(1.043); } 50.0% { transform: translate(0.00px, 1.10px) scale(1.050); } 58.33% { transform: translate(-1.75px, 0.95px) scale(1.043); } 66.67% { transform: translate(-3.03px, 0.55px) scale(1.025); } 75.0% { transform: translate(-3.50px, 0.00px) scale(1.000); } 83.33% { transform: translate(-3.03px, -0.55px) scale(0.975); } 91.67% { transform: translate(-1.75px, -0.95px) scale(0.957); } 100.0% { transform: translate(-0.00px, -1.10px) scale(0.950); } }@keyframes hc-mark { 0.0% { transform: translate(0.00px, -2.60px); opacity: 0.80; } 8.33% { transform: translate(7.00px, -2.25px); opacity: 0.77; } 16.67% { transform: translate(12.12px, -1.30px); opacity: 0.69; } 25.0% { transform: translate(14.00px, -0.00px); opacity: 0.57; } 33.33% { transform: translate(12.12px, 1.30px); opacity: 0.46; } 41.67% { transform: translate(7.00px, 2.25px); opacity: 0.38; } 50.0% { transform: translate(0.00px, 2.60px); opacity: 0.35; } 58.33% { transform: translate(-7.00px, 2.25px); opacity: 0.38; } 66.67% { transform: translate(-12.12px, 1.30px); opacity: 0.46; } 75.0% { transform: translate(-14.00px, 0.00px); opacity: 0.57; } 83.33% { transform: translate(-12.12px, -1.30px); opacity: 0.69; } 91.67% { transform: translate(-7.00px, -2.25px); opacity: 0.77; } 100.0% { transform: translate(-0.00px, -2.60px); opacity: 0.80; } }@keyframes hc-hum { from { opacity: .9; } to { opacity: 1; } }@keyframes hc-zap { 0%, 100% { opacity: 0; } 50% { opacity: .55; } }@keyframes hc-sway { 0%, 100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
`;

return { HC_ART, HC_ART_OPEN, STYLES };
})();
/* jscpd:ignore-end */
