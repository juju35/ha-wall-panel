// ── Mailbox (ha-mailbox-card) ──
// Copied from ha-mailbox-card src/mailbox-card.js (MB_LOOP, mbScene, mbBox) — the repos stay independent: keep it in step by hand, never import across repos.
// Wrapped in its own scope, so its names never meet the card's. Left out of the duplication check: copies, by design.
/* jscpd:ignore-start */
const WP_ART_MAILBOX = (() => {


const MB_LOOP = 3;

// ── Banner ───────────────────────────────────────────────────────────────────
// The illustrated header's scene: 200 × 80, drawn to the banner's right edge. A white picket fence, the mailbox on
// its post, its red flag up while mail waits (rising, when animated), a bush. By night, the same in the dark.
const mbScene = ({ night, up, animate }) => {
  const fence = night ? ["#3a4250", "#2a303a"] : ["#ffffff", "#d6dbe0"];
  const pickets = Array.from({ length: 12 }, (_, i) => `<path d="M${i * 18} 80 V44 l5 -6 l5 6 V80 Z"/>`).join("");
  return `<g fill="${fence[0]}" stroke="${fence[1]}">${pickets}<rect x="0" y="52" width="200" height="4"/></g>
    <rect x="104" y="40" width="8" height="40" fill="${night ? "#4a3a30" : "#8a5a3b"}"/>
    ${mbBox({ x: 86, y: 22, s: 1, night, up, animate })}
    <circle cx="170" cy="58" r="9" fill="${night ? "#2c4a34" : "#5aa83c"}"/><circle cx="182" cy="62" r="7" fill="${night ? "#335a3c" : "#6fbe4e"}"/>`;
};

// The mailbox: a rounded box, its door, the letters inside when there is mail (`letters`), its flag on the side, up
// (`up`) or down; `animate` raises the flag once per loop. Drawn at (x, y), scale `s`.
const mbBox = ({ x, y, s, night, up, animate, letters = false }) => {
  const [dark, light] = night ? ["#24508a", "#2f65aa"] : ["#2f6fb5", "#3b7fd4"];
  // The flag's pole, on the box's side, standing above it when up; down, it lies along the box (a quarter turn
  // around its foot).
  const fx = 38;
  const pv = `${fx + 1.5} 24`;
  const turn = up && animate ? `<animateTransform attributeName="transform" type="rotate" values="-90 ${pv};-90 ${pv};0 ${pv};0 ${pv}" keyTimes="0;.2;.45;1" dur="${MB_LOOP}s" repeatCount="indefinite"/>` : "";
  const flag = `<g transform="${up ? "" : `rotate(-90 ${pv})`}"><rect x="${fx}" y="-12" width="3" height="36" fill="${night ? "#8c96a3" : "#7b8794"}"/><path d="M${fx + 3} -12 h14 v9 h-14z" fill="#e03131"/>${turn}</g>`;
  // The letter, inside the box's mouth (its bottom at 28): it never hangs below the box.
  const mail = letters ? `<rect x="4" y="15" width="20" height="11" rx="1.5" fill="#fff"/><path d="M4 15 l10 6 l10 -6" fill="none" stroke="#c9ced6" stroke-width="1"/>` : "";
  return `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M0 14 a14 14 0 0 1 28 0 v14 h-28 z" fill="${dark}"/>${mail}
      <path d="M0 28 h44 v-14 a14 14 0 0 0 -14 -14 h-16 a14 14 0 0 1 14 14" fill="${light}"/>
      <rect x="4" y="18" width="12" height="2" rx="1" fill="#fff" opacity="${letters ? 0 : 0.7}"/>${flag}</g>`;
};

// The status pill's place, decided by measurement after each render and each new width (the same rule on every
// card): on the title row, right after the title, only when the whole title and the pill's whole label fit there;
// otherwise on its own line under the subtitle (clamped to one line). When the label is still cut there, or the text

return { mbScene, mbBox };
})();
/* jscpd:ignore-end */
