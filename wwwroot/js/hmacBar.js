import { byId, copyText, escapeHtml } from "./dom.js";

const LOCK_ICON_SVG = `
  <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
`;

export function renderHmacBar(hmac, isLoading = false) {
  const bar = byId("hmac-bar");
  if (!bar) return;

  const hashContent = isLoading
    ? `<span class="text-xs text-stone-500">Sealing next move...</span>`
    : `<code class="mono-hash text-xs font-medium text-stone-900">${escapeHtml(hmac || "none")}</code>`;

  bar.innerHTML = `
    <div class="flex items-center justify-between border-b-2 border-dashed border-stone-300 pb-2.5">
      <div class="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-900">
        ${LOCK_ICON_SVG}
        <span>Round Ticket</span>
      </div>
      <span class="rounded-sm border border-stone-900 bg-stone-100 px-1.5 py-0.5 text-[10px] font-bold uppercase">HMAC-SHA256</span>
    </div>

    <p class="mt-2.5 text-xs leading-relaxed text-stone-600">
      The CPU already picked its move for the next click. Only this hash is visible until you play.
    </p>

    <div class="mt-2.5 rounded-sm border border-stone-400 bg-[#f5f0e6] px-2.5 py-2">
      ${hashContent}
    </div>

    <button
      id="btn-copy-hmac"
      type="button"
      class="game-btn mt-3 w-full rounded-md bg-stone-100 px-3 py-1.5 text-xs font-bold uppercase tracking-wide"
      ${isLoading || !hmac ? "disabled" : ""}>
      Copy HMAC
    </button>
  `;

  const copyBtn = byId("btn-copy-hmac");
  if (copyBtn && hmac && !isLoading) {
    copyBtn.addEventListener("click", () => copyText(hmac, "HMAC"));
  }
}
