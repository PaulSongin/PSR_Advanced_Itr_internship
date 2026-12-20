import { fetchRules } from "./api.js";
import { byId, escapeHtml } from "./dom.js";
import { getMoveVisual } from "./icons.js";

function renderChips(items, chipClass) {
  return items
    .map((name) => `<span class="inline-block rounded-sm border border-stone-900 px-1.5 py-0.5 text-[11px] font-semibold ${chipClass}">${escapeHtml(name)}</span>`)
    .join(" ");
}

function renderRulesShell(bodyHtml, subtitle = "Loading rules...") {
  return `
    <div class="modal-box game-panel max-w-3xl rounded-lg p-5 text-stone-900">
      <div class="flex items-start justify-between gap-3 border-b-2 border-stone-900/15 pb-3">
        <div>
          <h3 class="text-base font-bold uppercase tracking-wide">Circle Rules</h3>
          <p class="mt-0.5 text-xs text-stone-600">${escapeHtml(subtitle)}</p>
        </div>
        <button id="rules-close" type="button" class="game-btn rounded-sm bg-stone-100 px-2.5 py-1 text-xs font-bold">Close</button>
      </div>
      <div class="mt-4 max-h-[65vh] overflow-auto">${bodyHtml}</div>
    </div>
    <form method="dialog" class="modal-backdrop"><button>close</button></form>
  `;
}

function renderRulesTable(rules) {
  const rows = rules
    .map((rule) => {
      const { iconHtml } = getMoveVisual(rule.move);
      const num = String(rule.index + 1).padStart(2, "0");
      return `
        <tr class="border-b border-stone-300 align-top">
          <td class="py-2.5 pr-3 font-mono text-xs font-bold text-stone-500">${num}</td>
          <td class="py-2.5 pr-4">
            <div class="flex items-center gap-2.5">
              <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-stone-900 bg-stone-100 p-1 [&_svg]:h-5 [&_svg]:w-5">${iconHtml}</span>
              <span class="text-sm font-bold text-stone-900">${escapeHtml(rule.move)}</span>
            </div>
          </td>
          <td class="py-2.5 pr-4">
            <div class="flex flex-wrap gap-1">${renderChips(rule.beats, "bg-emerald-100 text-stone-900")}</div>
          </td>
          <td class="py-2.5">
            <div class="flex flex-wrap gap-1">${renderChips(rule.losesTo, "bg-rose-100 text-stone-900")}</div>
          </td>
        </tr>
      `;
    })
    .join("");

  return `
    <table class="w-full border-collapse text-left">
      <thead>
        <tr class="border-b-2 border-stone-900 text-[11px] font-bold uppercase tracking-wide text-stone-700">
          <th class="pb-2 pr-3">#</th>
          <th class="pb-2 pr-4">Move</th>
          <th class="pb-2 pr-4">Beats</th>
          <th class="pb-2">Loses to</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

export async function openRulesModal(moves) {
  const dialog = byId("rules-modal");
  if (!dialog) return;

  dialog.innerHTML = renderRulesShell(`<p class="py-6 text-center text-sm text-stone-600">Loading...</p>`);
  byId("rules-close")?.addEventListener("click", () => dialog.close());
  dialog.showModal();

  try {
    const data = await fetchRules(moves);
    const subtitle = `${data.moves.length} moves in circle. Each move beats ${data.beatsCountPerMove} and loses to ${data.beatsCountPerMove}.`;
    dialog.innerHTML = renderRulesShell(renderRulesTable(data.rules), subtitle);
  } catch (err) {
    dialog.innerHTML = renderRulesShell(
      `<div class="rounded-sm border-2 border-stone-900 bg-rose-100 p-3 text-sm text-stone-900">${escapeHtml(err.message)}</div>`,
      "Could not load rules",
    );
  }

  byId("rules-close")?.addEventListener("click", () => dialog.close());
}
