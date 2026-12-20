import { fetchRandomNames } from "./api.js";
import { byId, escapeHtml, showToast } from "./dom.js";
import { enableDragSort } from "./dragSort.js";
import { getMoveVisual } from "./icons.js";
import { validateDraftMoves } from "./moveValidation.js";

const DEFAULT_MOVES = ["Rock", "Paper", "Scissors"];

const GRIP_SVG = `
  <svg class="h-4 w-4 text-stone-500" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <circle cx="5" cy="3.5" r="1.2" /><circle cx="11" cy="3.5" r="1.2" />
    <circle cx="5" cy="8" r="1.2" /><circle cx="11" cy="8" r="1.2" />
    <circle cx="5" cy="12.5" r="1.2" /><circle cx="11" cy="12.5" r="1.2" />
  </svg>
`;

const REMOVE_SVG = `
  <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
`;

function renderShell() {
  return `
    <div class="modal-box game-panel max-w-xl rounded-lg p-5 text-stone-900">
      <div class="flex items-start justify-between gap-3 border-b-2 border-stone-900/15 pb-3">
        <div>
          <h3 class="text-base font-bold uppercase tracking-wide">Move Settings</h3>
          <p class="mt-0.5 text-xs text-stone-600">Drag rows by the grip to reorder circle rules. Odd count >= 3.</p>
        </div>
        <button id="settings-close" type="button" class="game-btn rounded-sm bg-stone-100 px-2.5 py-1 text-xs font-bold">Close</button>
      </div>

      <div class="mt-3 flex flex-wrap items-center gap-2">
        <button id="settings-add-1" type="button" class="game-btn rounded-sm bg-amber-200 px-2.5 py-1 text-xs font-bold">+1 Move</button>
        <button id="settings-add-2" type="button" class="game-btn rounded-sm bg-sky-200 px-2.5 py-1 text-xs font-bold">+2 Moves</button>
        <button id="settings-reset" type="button" class="game-btn rounded-sm bg-stone-100 px-2.5 py-1 text-xs font-semibold">Reset defaults</button>
        <span id="settings-count" class="ml-auto mono-hash text-xs font-bold text-stone-600"></span>
      </div>

      <ul id="settings-move-list" class="mt-3 flex max-h-[45vh] flex-col gap-2 overflow-y-auto pr-1"></ul>

      <div id="settings-status" class="mt-3 rounded-sm border-2 border-stone-900 px-3 py-2 text-xs font-semibold"></div>

      <div class="mt-4 flex items-center justify-end gap-2 border-t border-stone-300 pt-3">
        <button id="settings-cancel" type="button" class="game-btn rounded-md bg-stone-100 px-3 py-1.5 text-xs font-bold">Cancel</button>
        <button id="settings-apply" type="button" class="game-btn rounded-md bg-stone-900 px-4 py-1.5 text-xs font-bold text-stone-50">Apply &amp; Start</button>
      </div>
    </div>
    <form method="dialog" class="modal-backdrop"><button>close</button></form>
  `;
}

function renderRow(name, index) {
  const { iconHtml, accentClass } = getMoveVisual(name);
  const num = String(index + 1).padStart(2, "0");
  return `
    <li
      draggable="true"
      data-drag-row
      data-drag-index="${index}"
      class="drag-row flex items-center gap-2 rounded-md border-2 border-stone-900 bg-white px-2 py-1.5">
      <button type="button" data-drag-handle title="Drag to reorder" class="cursor-grab rounded-sm p-1 hover:bg-stone-100 active:cursor-grabbing">
        ${GRIP_SVG}
      </button>
      <span class="mono-hash w-5 text-xs font-bold text-stone-500">${num}</span>
      <span data-icon-slot="${index}" class="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-stone-900 p-1 [&_svg]:h-5 [&_svg]:w-5 ${accentClass}">
        ${iconHtml}
      </span>
      <input
        type="text"
        maxlength="40"
        data-name-input="${index}"
        value="${escapeHtml(name)}"
        placeholder="Move name"
        class="min-w-0 flex-1 rounded-sm border border-stone-400 bg-stone-50 px-2 py-1 text-sm font-semibold text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none" />
      <button type="button" data-remove-index="${index}" title="Remove move" class="game-btn rounded-sm bg-rose-100 p-1.5 text-stone-900">
        ${REMOVE_SVG}
      </button>
    </li>
  `;
}

export function openSettingsModal(currentMoves, onApply) {
  const dialog = byId("settings-modal");
  if (!dialog) return;

  let draftMoves = [...currentMoves];
  let isAdding = false;

  dialog.innerHTML = renderShell();
  dialog.showModal();

  const updateValidation = () => {
    const result = validateDraftMoves(draftMoves);
    const countEl = byId("settings-count");
    const statusEl = byId("settings-status");
    const applyBtn = byId("settings-apply");

    if (countEl) countEl.textContent = `${draftMoves.length} moves`;
    if (applyBtn) applyBtn.disabled = !result.valid;

    if (statusEl) {
      if (result.valid) {
        const half = (result.normalized.length - 1) / 2;
        statusEl.className = "mt-3 rounded-sm border-2 border-stone-900 bg-emerald-100 px-3 py-2 text-xs font-semibold text-stone-900";
        statusEl.textContent = `Ready: ${result.normalized.length} moves. Each move beats ${half} and loses to ${half}.`;
      } else {
        statusEl.className = "mt-3 rounded-sm border-2 border-stone-900 bg-amber-100 px-3 py-2 text-xs font-semibold text-stone-900";
        statusEl.textContent = result.error;
      }
    }
  };

  const renderList = () => {
    const listEl = byId("settings-move-list");
    if (!listEl) return;

    listEl.innerHTML = draftMoves.map((name, i) => renderRow(name, i)).join("");

    listEl.querySelectorAll("[data-name-input]").forEach((input) => {
      input.addEventListener("input", () => {
        const idx = Number(input.getAttribute("data-name-input"));
        draftMoves[idx] = input.value;
        const iconSlot = listEl.querySelector(`[data-icon-slot="${idx}"]`);
        if (iconSlot) {
          const { iconHtml, accentClass } = getMoveVisual(input.value);
          iconSlot.className = `flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-stone-900 p-1 [&_svg]:h-5 [&_svg]:w-5 ${accentClass}`;
          iconSlot.innerHTML = iconHtml;
        }
        updateValidation();
      });
    });

    listEl.querySelectorAll("[data-remove-index]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-remove-index"));
        draftMoves.splice(idx, 1);
        renderList();
      });
    });

    enableDragSort(listEl, (from, to) => {
      const [moved] = draftMoves.splice(from, 1);
      draftMoves.splice(to, 0, moved);
      renderList();
    });

    updateValidation();
  };

  const addRandomMoves = async (count) => {
    if (isAdding) return;
    isAdding = true;
    try {
      const data = await fetchRandomNames(draftMoves, count);
      draftMoves.push(...data.names);
      renderList();
      const listEl = byId("settings-move-list");
      if (listEl) listEl.scrollTop = listEl.scrollHeight;
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      isAdding = false;
    }
  };

  byId("settings-close")?.addEventListener("click", () => dialog.close());
  byId("settings-cancel")?.addEventListener("click", () => dialog.close());
  byId("settings-add-1")?.addEventListener("click", () => addRandomMoves(1));
  byId("settings-add-2")?.addEventListener("click", () => addRandomMoves(2));
  byId("settings-reset")?.addEventListener("click", () => {
    draftMoves = [...DEFAULT_MOVES];
    renderList();
  });
  byId("settings-apply")?.addEventListener("click", () => {
    const result = validateDraftMoves(draftMoves);
    if (!result.valid) {
      updateValidation();
      return;
    }
    dialog.close();
    onApply(result.normalized);
  });

  renderList();
}
