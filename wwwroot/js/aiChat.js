import { askAiHelper, fetchAiStatus } from "./api.js";
import { byId, escapeHtml } from "./dom.js";

const messages = [];
let aiStatus = null;
let isSending = false;

function buildSuggestions(moves) {
  const first = moves[0] ?? "Rock";
  const second = moves[1] ?? "Paper";
  const last = moves[moves.length - 1] ?? "Scissors";
  return [
    `What move wins against ${last}?`,
    `Does ${second} beat ${first}?`,
    "What is the best possible strategy?",
  ];
}

function renderShell(moves) {
  const suggestions = buildSuggestions(moves)
    .map(
      (q) =>
        `<button type="button" data-quick-q="${escapeHtml(q)}" class="game-btn rounded-sm bg-stone-100 px-2 py-1 text-left text-[11px] font-semibold text-stone-800">${escapeHtml(q)}</button>`,
    )
    .join("");

  return `
    <div class="modal-box game-panel max-w-xl rounded-lg p-5 text-stone-900">
      <div class="flex items-start justify-between gap-3 border-b-2 border-stone-900/15 pb-3">
        <div>
          <h3 class="text-base font-bold uppercase tracking-wide">AI Helper</h3>
          <div class="mt-1 flex flex-wrap items-center gap-2 text-xs text-stone-600">
            <span>Context: ${moves.length} moves</span>
            <span id="ai-status-pill" class="rounded-sm border border-stone-900 bg-stone-100 px-1.5 py-0.5 text-[10px] font-bold uppercase">Checking...</span>
          </div>
        </div>
        <div class="flex gap-1.5">
          <button id="ai-clear" type="button" class="game-btn rounded-sm bg-stone-100 px-2.5 py-1 text-xs font-semibold">Clear</button>
          <button id="ai-close" type="button" class="game-btn rounded-sm bg-stone-100 px-2.5 py-1 text-xs font-bold">Close</button>
        </div>
      </div>

      <div id="ai-config-note" class="mt-3 hidden rounded-sm border-2 border-stone-900 bg-amber-100 px-3 py-2 text-xs text-stone-900"></div>

      <div id="ai-messages" class="mt-3 flex h-64 flex-col gap-2 overflow-y-auto rounded-sm border-2 border-stone-900 bg-[#f5f0e6] p-3"></div>

      <div class="mt-3 flex flex-wrap gap-1.5">${suggestions}</div>

      <form id="ai-form" class="mt-3 flex gap-2">
        <input
          id="ai-input"
          type="text"
          maxlength="500"
          placeholder="Ask about matchups or strategy..."
          class="min-w-0 flex-1 rounded-sm border-2 border-stone-900 bg-white px-2.5 py-1.5 text-sm text-stone-900 focus:outline-none" />
        <button id="ai-send" type="submit" class="game-btn rounded-md bg-stone-900 px-4 py-1.5 text-xs font-bold text-stone-50">Send</button>
      </form>
    </div>
    <form method="dialog" class="modal-backdrop"><button>close</button></form>
  `;
}

function renderStatus() {
  const pill = byId("ai-status-pill");
  const note = byId("ai-config-note");
  if (!pill || !note) return;

  if (!aiStatus) {
    pill.textContent = "Offline";
    pill.className = "rounded-sm border border-stone-900 bg-stone-200 px-1.5 py-0.5 text-[10px] font-bold uppercase";
    return;
  }

  if (aiStatus.configured) {
    pill.textContent = `Ready (${aiStatus.model})`;
    pill.className = "rounded-sm border border-stone-900 bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold uppercase";
    note.classList.add("hidden");
  } else {
    pill.textContent = "Key missing";
    pill.className = "rounded-sm border border-stone-900 bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold uppercase";
    note.classList.remove("hidden");
    note.textContent = "GEMINI_API_KEY is not set on the server yet. Once you add the key and restart, the bot will answer questions using the current move order.";
  }
}

function renderMessages() {
  const box = byId("ai-messages");
  if (!box) return;

  if (messages.length === 0 && !isSending) {
    box.innerHTML = `<p class="text-xs text-stone-600">Ask anything about the active circle rules or optimal strategy, or click a quick question below.</p>`;
    return;
  }

  const html = messages
    .map((msg) => {
      if (msg.role === "user") {
        return `
          <div class="ml-8 self-end rounded-md border-2 border-stone-900 bg-amber-200 px-3 py-2 text-xs text-stone-900">
            <div class="mb-0.5 text-[10px] font-bold uppercase text-stone-700">You</div>
            <div class="whitespace-pre-wrap">${escapeHtml(msg.text)}</div>
          </div>
        `;
      }

      const bgClass = msg.role === "error" ? "bg-rose-100" : "bg-white";
      const label = msg.role === "error" ? "Notice" : "Bot";
      return `
        <div class="mr-8 self-start rounded-md border-2 border-stone-900 ${bgClass} px-3 py-2 text-xs text-stone-900">
          <div class="mb-0.5 text-[10px] font-bold uppercase text-stone-600">${label}</div>
          <div class="whitespace-pre-wrap leading-relaxed">${escapeHtml(msg.text)}</div>
        </div>
      `;
    })
    .join("");

  const thinking = isSending
    ? `<div class="mr-8 self-start rounded-md border border-dashed border-stone-500 bg-stone-100 px-3 py-1.5 text-xs text-stone-600">Thinking...</div>`
    : "";

  box.innerHTML = html + thinking;
  box.scrollTop = box.scrollHeight;
}

export async function openAiModal(getMoves) {
  const dialog = byId("ai-modal");
  if (!dialog) return;

  const moves = getMoves();
  dialog.innerHTML = renderShell(moves);
  dialog.showModal();
  renderMessages();

  const submitQuestion = async (rawText) => {
    const question = rawText.trim();
    if (!question || isSending) return;

    const input = byId("ai-input");
    const sendBtn = byId("ai-send");
    messages.push({ role: "user", text: question });
    if (input) input.value = "";
    isSending = true;
    if (sendBtn) sendBtn.disabled = true;
    renderMessages();

    try {
      const data = await askAiHelper(question, getMoves());
      messages.push({ role: "bot", text: data.answer });
    } catch (err) {
      messages.push({ role: "error", text: err.message });
    } finally {
      isSending = false;
      if (sendBtn) sendBtn.disabled = false;
      renderMessages();
      input?.focus();
    }
  };

  byId("ai-close")?.addEventListener("click", () => dialog.close());
  byId("ai-clear")?.addEventListener("click", () => {
    messages.length = 0;
    renderMessages();
  });
  byId("ai-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    submitQuestion(byId("ai-input")?.value ?? "");
  });
  dialog.querySelectorAll("[data-quick-q]").forEach((btn) => {
    btn.addEventListener("click", () => {
      submitQuestion(btn.getAttribute("data-quick-q") ?? "");
    });
  });

  try {
    aiStatus = await fetchAiStatus();
  } catch {
    aiStatus = null;
  }
  renderStatus();
}
