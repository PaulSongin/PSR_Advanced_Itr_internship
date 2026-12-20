import { openAiModal } from "./aiChat.js";
import { fetchDefaults, playRound, startRound } from "./api.js";
import { renderBattleStage } from "./battleStage.js";
import { byId, showToast } from "./dom.js";
import { renderHmacBar } from "./hmacBar.js";
import { openVerifyModal } from "./hmacVerifier.js";
import { renderMoveGrid } from "./moveGrid.js";
import { openRulesModal } from "./rulesView.js";
import { openSettingsModal } from "./settingsModal.js";
import { getState, setActiveRound, setBusy, setLastResult, setMoves } from "./state.js";

function updateHeaderPill() {
  const pill = byId("mode-pill");
  if (pill) {
    pill.textContent = `${getState().moves.length} moves`;
  }
}

function setStatus(text) {
  const el = byId("round-status");
  if (el) el.textContent = text;
}

function renderArena() {
  const state = getState();
  renderMoveGrid(state.moves, {
    disabled: state.isBusy || !state.roundToken,
    lastPlayerIndex: state.lastResult?.playerMoveIndex ?? null,
    onSelectMove: handleMoveSelect,
  });
  renderBattleStage(state.lastResult, {
    onVerifyClick: (result) => openVerifyModal(result),
  });
}

async function beginNewRound() {
  const state = getState();
  renderHmacBar(null, true);
  setStatus("Sealing next round...");

  try {
    const data = await startRound(state.moves);
    setActiveRound(data.roundToken, data.hmac);
    renderHmacBar(data.hmac, false);
    setStatus("Pick a move");
  } catch (err) {
    setActiveRound(null, null);
    renderHmacBar(null, false);
    setStatus("Could not start round");
    showToast(err.message, "error");
  }
}

async function handleMoveSelect(playerMoveIndex) {
  const state = getState();
  if (state.isBusy || !state.roundToken) return;

  setBusy(true);
  setStatus("Resolving round...");
  renderArena();

  try {
    const result = await playRound(state.roundToken, playerMoveIndex);
    setLastResult(result);
    setActiveRound(null, null);
    renderBattleStage(result, {
      onVerifyClick: (r) => openVerifyModal(r),
    });
    await beginNewRound();
  } catch (err) {
    showToast(err.message, "error");
    await beginNewRound();
  } finally {
    setBusy(false);
    renderArena();
  }
}

async function handleApplyMoves(newMoves) {
  setMoves(newMoves);
  setLastResult(null);
  setActiveRound(null, null);
  updateHeaderPill();
  renderArena();
  await beginNewRound();
  renderArena();
  showToast(`Updated to ${newMoves.length} moves`, "success");
}

function wirePlaceholderButtons() {
  byId("btn-rules")?.addEventListener("click", () =>
    openRulesModal(getState().moves));
  byId("btn-settings")?.addEventListener("click", () =>
    openSettingsModal(getState().moves, handleApplyMoves));
  byId("btn-ai")?.addEventListener("click", () =>
    openAiModal(() => getState().moves));
}

async function init() {
  wirePlaceholderButtons();
  renderBattleStage(null);

  try {
    const defaults = await fetchDefaults();
    setMoves(defaults.moves);
  } catch {
    showToast("Using default Rock / Paper / Scissors moves.", "warning");
  }

  updateHeaderPill();
  renderArena();
  await beginNewRound();
  renderArena();
}

document.addEventListener("DOMContentLoaded", init);
