import { byId, copyText, escapeHtml } from "./dom.js";
import { getMoveVisual } from "./icons.js";

const OUTCOME_META = {
  win: { label: "WIN", stampClass: "stamp-win" },
  lose: { label: "LOSE", stampClass: "stamp-lose" },
  draw: { label: "DRAW", stampClass: "stamp-draw" },
};

const TARGET_ICON_SVG = `
  <svg class="h-8 w-8 text-stone-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
  </svg>
`;

const LOCK_ICON_SVG = `
  <svg class="h-8 w-8 text-stone-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
`;

function renderIdleStage() {
  return `
    <div class="flex items-baseline justify-between border-b-2 border-stone-900/15 pb-3">
      <h2 class="text-sm font-bold uppercase tracking-wide text-stone-900">Duel table</h2>
      <span class="text-xs text-stone-500">Waiting for your pick</span>
    </div>

    <div class="mt-4 grid grid-cols-1 items-stretch gap-4 sm:grid-cols-[1fr_auto_1fr]">
      <div class="flex flex-col justify-between rounded-md border-2 border-dashed border-stone-400 bg-stone-50 p-4">
        <div class="text-[11px] font-bold uppercase tracking-wide text-stone-500">You</div>
        <div class="my-3 flex items-center gap-3">
          ${TARGET_ICON_SVG}
          <span class="text-sm font-semibold text-stone-600">Pick a card below</span>
        </div>
      </div>

      <div class="flex items-center justify-center text-xs font-black uppercase tracking-widest text-stone-400">vs</div>

      <div class="flex flex-col justify-between rounded-md border-2 border-dashed border-stone-900/40 bg-amber-50/70 p-4">
        <div class="text-[11px] font-bold uppercase tracking-wide text-stone-600">CPU</div>
        <div class="my-3 flex items-center gap-3">
          ${LOCK_ICON_SVG}
          <span class="text-sm font-semibold text-stone-700">Move locked in ticket</span>
        </div>
      </div>
    </div>
  `;
}

function renderFighterCard(role, moveName, isWinner) {
  const { iconHtml, accentClass } = getMoveVisual(moveName);
  const winTag = isWinner
    ? `<span class="rounded-sm border border-stone-900 bg-emerald-200 px-1.5 py-0.5 text-[10px] font-bold uppercase">winner</span>`
    : "";

  return `
    <div class="card-reveal flex flex-col justify-between rounded-md border-2 border-stone-900 p-4 ${accentClass}">
      <div class="flex items-center justify-between gap-2">
        <span class="text-[11px] font-bold uppercase tracking-wide text-stone-700">${escapeHtml(role)}</span>
        ${winTag}
      </div>
      <div class="mt-3 flex items-center gap-3">
        <div class="shrink-0">${iconHtml}</div>
        <div class="truncate text-xl font-bold tracking-tight text-stone-900">${escapeHtml(moveName)}</div>
      </div>
    </div>
  `;
}

function renderProofStrip(result) {
  return `
    <div class="mt-5 rounded-md border-2 border-stone-900 bg-[#f5f0e6] p-3.5 text-left">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 pb-2">
        <span class="text-xs font-bold uppercase tracking-wide text-stone-900">Last round proof</span>
        <div class="flex gap-2">
          <button id="btn-copy-key" type="button" class="game-btn rounded-sm bg-white px-2.5 py-1 text-xs font-semibold">Copy key</button>
          <button id="btn-verify-fairness" type="button" class="game-btn rounded-sm bg-sky-200 px-2.5 py-1 text-xs font-semibold">Verify</button>
        </div>
      </div>
      <dl class="mt-2.5 grid gap-1.5 text-xs">
        <div class="flex flex-wrap gap-x-2"><dt class="font-semibold text-stone-600">CPU move:</dt><dd class="font-bold text-stone-900">${escapeHtml(result.computerMove)}</dd></div>
        <div><dt class="font-semibold text-stone-600">Secret key (hex):</dt><dd class="mono-hash mt-0.5 text-stone-800">${escapeHtml(result.secretKeyHex)}</dd></div>
        <div><dt class="font-semibold text-stone-600">Committed HMAC:</dt><dd class="mono-hash mt-0.5 text-stone-800">${escapeHtml(result.hmac)}</dd></div>
      </dl>
    </div>
  `;
}

export function renderBattleStage(lastResult, { onVerifyClick } = {}) {
  const stage = byId("battle-stage");
  if (!stage) return;

  if (!lastResult) {
    stage.innerHTML = renderIdleStage();
    return;
  }

  const meta = OUTCOME_META[lastResult.outcome] ?? OUTCOME_META.draw;

  stage.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-stone-900/15 pb-3">
      <div>
        <h2 class="text-sm font-bold uppercase tracking-wide text-stone-900">Last duel</h2>
        <p class="text-xs text-stone-600">${escapeHtml(lastResult.summary)}</p>
      </div>
      <span class="stamp-pop rounded-sm px-3 py-1 text-sm font-black uppercase tracking-wider ${meta.stampClass}">${meta.label}</span>
    </div>

    <div class="mt-4 grid grid-cols-1 items-stretch gap-4 sm:grid-cols-[1fr_auto_1fr]">
      ${renderFighterCard("You", lastResult.playerMove, lastResult.outcome === "win")}
      <div class="flex items-center justify-center text-xs font-black uppercase tracking-widest text-stone-400">vs</div>
      ${renderFighterCard("CPU", lastResult.computerMove, lastResult.outcome === "lose")}
    </div>

    ${renderProofStrip(lastResult)}
  `;

  byId("btn-copy-key")?.addEventListener("click", () => copyText(lastResult.secretKeyHex, "Secret key"));
  byId("btn-verify-fairness")?.addEventListener("click", () => onVerifyClick?.(lastResult));
}
