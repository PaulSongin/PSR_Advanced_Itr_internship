import { computeHmacSha256Hex } from "./crypto.js";
import { byId, escapeHtml } from "./dom.js";

function renderVerifyShell(roundResult) {
  return `
    <div class="modal-box game-panel max-w-xl rounded-lg p-5 text-stone-900">
      <div class="flex items-start justify-between gap-3 border-b-2 border-stone-900/15 pb-3">
        <div>
          <h3 class="text-base font-bold uppercase tracking-wide">Verify Fairness</h3>
          <p class="mt-0.5 text-xs text-stone-600">
            External check: HMAC-SHA256, Key = Hex, Message = UTF-8.
          </p>
        </div>
        <button id="verify-close" type="button" class="game-btn rounded-sm bg-stone-100 px-2.5 py-1 text-xs font-bold">Close</button>
      </div>

      <div class="mt-4 grid gap-3 text-xs">
        <label class="grid gap-1">
          <span class="font-bold uppercase tracking-wide text-stone-700">Computer move (UTF-8 message)</span>
          <input
            id="verify-message"
            type="text"
            class="mono-hash rounded-sm border-2 border-stone-900 bg-white px-2.5 py-1.5 text-sm text-stone-900"
            value="${escapeHtml(roundResult.computerMove)}" />
        </label>

        <label class="grid gap-1">
          <span class="font-bold uppercase tracking-wide text-stone-700">Secret key (hex)</span>
          <textarea
            id="verify-key"
            rows="2"
            class="mono-hash rounded-sm border-2 border-stone-900 bg-white px-2.5 py-1.5 text-xs text-stone-900">${escapeHtml(roundResult.secretKeyHex)}</textarea>
        </label>

        <div class="rounded-sm border border-stone-400 bg-[#f5f0e6] px-2.5 py-2">
          <div class="font-bold uppercase tracking-wide text-stone-600">Committed HMAC (shown before your pick)</div>
          <code class="mono-hash mt-1 block text-stone-900">${escapeHtml(roundResult.hmac)}</code>
        </div>

        <div class="rounded-sm border-2 border-stone-900 bg-stone-50 px-2.5 py-2">
          <div class="flex items-center justify-between gap-2">
            <span class="font-bold uppercase tracking-wide text-stone-700">Computed HMAC (live in browser)</span>
            <span id="verify-status" class="rounded-sm px-2 py-0.5 text-[11px] font-black uppercase tracking-wider">...</span>
          </div>
          <code id="verify-computed" class="mono-hash mt-1.5 block text-stone-900"></code>
        </div>
      </div>

      <div class="mt-4 flex items-center justify-between gap-2 border-t border-stone-300 pt-3">
        <span class="text-[11px] text-stone-600">Try changing 1 letter in the move to see the hash change.</span>
        <button id="verify-reset" type="button" class="game-btn rounded-sm bg-amber-200 px-3 py-1 text-xs font-bold">Reset</button>
      </div>
    </div>
    <form method="dialog" class="modal-backdrop"><button>close</button></form>
  `;
}

async function refreshVerification(expectedHmac) {
  const msgEl = byId("verify-message");
  const keyEl = byId("verify-key");
  const outEl = byId("verify-computed");
  const badgeEl = byId("verify-status");
  if (!msgEl || !keyEl || !outEl || !badgeEl) return;

  try {
    const computed = await computeHmacSha256Hex(keyEl.value, msgEl.value);
    outEl.textContent = computed;

    if (computed === expectedHmac.toLowerCase()) {
      badgeEl.textContent = "MATCH";
      badgeEl.className = "stamp-win rounded-sm px-2 py-0.5 text-[11px] font-black uppercase tracking-wider";
    } else {
      badgeEl.textContent = "MISMATCH";
      badgeEl.className = "stamp-lose rounded-sm px-2 py-0.5 text-[11px] font-black uppercase tracking-wider";
    }
  } catch (err) {
    outEl.textContent = err.message;
    badgeEl.textContent = "INVALID KEY";
    badgeEl.className = "stamp-draw rounded-sm px-2 py-0.5 text-[11px] font-black uppercase tracking-wider";
  }
}

export function openVerifyModal(roundResult) {
  const dialog = byId("verify-modal");
  if (!dialog || !roundResult) return;

  dialog.innerHTML = renderVerifyShell(roundResult);
  dialog.showModal();

  const update = () => refreshVerification(roundResult.hmac);
  byId("verify-message")?.addEventListener("input", update);
  byId("verify-key")?.addEventListener("input", update);
  byId("verify-close")?.addEventListener("click", () => dialog.close());
  byId("verify-reset")?.addEventListener("click", () => {
    const msgEl = byId("verify-message");
    const keyEl = byId("verify-key");
    if (msgEl) msgEl.value = roundResult.computerMove;
    if (keyEl) keyEl.value = roundResult.secretKeyHex;
    update();
  });

  update();
}
