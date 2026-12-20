import { escapeHtml } from "./dom.js";

const SVG_ICON_PATHS = {
  rock: `<path d="M6 17L4 12l4-6h8l4 5-3 7-6 2-5-3z" /><path d="M8 6l3 6 5-1" />`,
  paper: `<path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" /><path d="M14 3v5h5" /><path d="M9 13h6M9 17h4" />`,
  scissors: `<circle cx="6.5" cy="7.5" r="2.5" /><circle cx="6.5" cy="16.5" r="2.5" /><path d="M8.7 9L20 19M8.7 15L20 5" />`,
  flame: `<path d="M12 3c2 3.5 5 5.8 5 10a5 5 0 0 1-10 0c0-2.5 1.2-4.5 2.5-6 .3 1.5 1.2 2.4 2 2.6C11.4 7.3 11.4 5 12 3z" />`,
  bolt: `<path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />`,
  frost: `<path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1" />`,
  cpu: `<rect x="7" y="7" width="10" height="10" rx="1.5" /><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4" />`,
  shield: `<path d="M12 3l7 3v6c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6l7-3z" />`,
  blade: `<path d="M19 5L8 16M14 4l6 6M5 19l3-3M4 20l1.5-1.5" />`,
};

const KNOWN_VISUALS = {
  rock: { svg: "rock", surfaceClass: "bg-stone-200 text-stone-900" },
  paper: { svg: "paper", surfaceClass: "bg-sky-100 text-stone-900" },
  scissors: { svg: "scissors", surfaceClass: "bg-rose-100 text-stone-900" },
  fire: { svg: "flame", surfaceClass: "bg-orange-100 text-stone-900" },
  magma: { svg: "flame", surfaceClass: "bg-red-100 text-stone-900" },
  phoenix: { svg: "flame", surfaceClass: "bg-amber-100 text-stone-900" },
  lightning: { svg: "bolt", surfaceClass: "bg-yellow-100 text-stone-900" },
  thunder: { svg: "bolt", surfaceClass: "bg-indigo-100 text-stone-900" },
  plasma: { svg: "bolt", surfaceClass: "bg-purple-100 text-stone-900" },
  frost: { svg: "frost", surfaceClass: "bg-cyan-100 text-stone-900" },
  glacier: { svg: "frost", surfaceClass: "bg-sky-100 text-stone-900" },
  borg: { svg: "cpu", surfaceClass: "bg-emerald-100 text-stone-900" },
  cyborg: { svg: "cpu", surfaceClass: "bg-teal-100 text-stone-900" },
  laser: { svg: "cpu", surfaceClass: "bg-pink-100 text-stone-900" },
  titan: { svg: "shield", surfaceClass: "bg-amber-100 text-stone-900" },
  aegis: { svg: "shield", surfaceClass: "bg-sky-100 text-stone-900" },
  paladin: { svg: "shield", surfaceClass: "bg-yellow-100 text-stone-900" },
  samurai: { svg: "blade", surfaceClass: "bg-rose-100 text-stone-900" },
  ninja: { svg: "blade", surfaceClass: "bg-slate-200 text-stone-900" },
  ronin: { svg: "blade", surfaceClass: "bg-red-100 text-stone-900" },
};

const FALLBACK_SURFACES = [
  "bg-amber-100 text-stone-900",
  "bg-emerald-100 text-stone-900",
  "bg-sky-100 text-stone-900",
  "bg-rose-100 text-stone-900",
  "bg-lime-100 text-stone-900",
  "bg-orange-100 text-stone-900",
];

function hashString(value) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function renderSvgIcon(pathMarkup) {
  return `
    <svg class="h-9 w-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      ${pathMarkup}
    </svg>
  `;
}

function getMonogram(moveName) {
  const parts = String(moveName ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return (parts[0] ?? "?").slice(0, 2).toUpperCase();
}

function renderCrestMonogram(moveName) {
  const label = escapeHtml(getMonogram(moveName));
  return `
    <svg class="h-10 w-10" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <polygon points="20,2 36,11 36,29 20,38 4,29 4,11" stroke="currentColor" stroke-width="2.2" fill="#fffdf8" />
      <text x="20" y="21" text-anchor="middle" dominant-baseline="central" fill="currentColor" font-size="13" font-weight="700" font-family="Space Grotesk, sans-serif">${label}</text>
    </svg>
  `;
}

export function getMoveVisual(moveName) {
  const key = String(moveName ?? "").trim().toLowerCase();
  const known = KNOWN_VISUALS[key];
  if (known) {
    return {
      iconHtml: renderSvgIcon(SVG_ICON_PATHS[known.svg]),
      accentClass: known.surfaceClass,
    };
  }

  const hash = hashString(key);
  return {
    iconHtml: renderCrestMonogram(moveName),
    accentClass: FALLBACK_SURFACES[hash % FALLBACK_SURFACES.length],
  };
}
