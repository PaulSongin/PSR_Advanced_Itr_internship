import { byId, escapeHtml } from "./dom.js";
import { getMoveVisual } from "./icons.js";

export function renderMoveGrid(moves, { disabled = false, lastPlayerIndex = null, onSelectMove } = {}) {
  const grid = byId("move-grid");
  if (!grid) return;

  const colClass =
    moves.length <= 3
      ? "grid-cols-1 sm:grid-cols-3"
      : moves.length === 5
        ? "grid-cols-2 sm:grid-cols-3"
        : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4";

  grid.className = `grid gap-3 ${colClass}`;

  grid.innerHTML = moves
    .map((move, index) => {
      const { iconHtml, accentClass } = getMoveVisual(move);
      const selectedClass = lastPlayerIndex === index ? "ring-2 ring-stone-900 ring-offset-2 ring-offset-[#f3ede2]" : "";
      const num = String(index + 1).padStart(2, "0");
      return `
        <button
          type="button"
          data-move-index="${index}"
          class="move-card flex flex-col items-start justify-between rounded-lg p-4 text-left ${accentClass} ${selectedClass}"
          ${disabled ? "disabled" : ""}>
          <div class="flex w-full items-start justify-between gap-2">
            <span class="flex h-10 w-10 items-center justify-center">${iconHtml}</span>
            <span class="mono-hash text-[11px] font-bold text-stone-600">${num}</span>
          </div>
          <span class="mt-3 w-full truncate text-base font-bold tracking-tight text-stone-900">${escapeHtml(move)}</span>
        </button>
      `;
    })
    .join("");

  if (disabled || !onSelectMove) return;

  grid.querySelectorAll("[data-move-index]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const index = Number(btn.getAttribute("data-move-index"));
      onSelectMove(index);
    });
  });
}
