const state = {
  moves: ["Rock", "Paper", "Scissors"],
  roundToken: null,
  currentHmac: null,
  lastResult: null,
  isBusy: false,
};

export function getState() {
  return state;
}

export function setMoves(moves) {
  state.moves = [...moves];
}

export function setActiveRound(roundToken, hmac) {
  state.roundToken = roundToken;
  state.currentHmac = hmac;
}

export function setLastResult(result) {
  state.lastResult = result;
}

export function setBusy(busy) {
  state.isBusy = Boolean(busy);
}
