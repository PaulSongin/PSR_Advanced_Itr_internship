async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers ?? {}) },
    ...options,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || `Request failed (${response.status})`);
  }

  return data;
}

export function fetchDefaults() {
  return requestJson("/api/game/defaults", { method: "GET" });
}

export function startRound(moves) {
  return requestJson("/api/game/start", {
    method: "POST",
    body: JSON.stringify({ moves }),
  });
}

export function playRound(roundToken, playerMoveIndex) {
  return requestJson("/api/game/play", {
    method: "POST",
    body: JSON.stringify({ roundToken, playerMoveIndex }),
  });
}

export function fetchRules(moves) {
  return requestJson("/api/game/rules", {
    method: "POST",
    body: JSON.stringify({ moves }),
  });
}

export function fetchRandomNames(exclude, count = 1) {
  return requestJson("/api/game/random-name", {
    method: "POST",
    body: JSON.stringify({ exclude, count }),
  });
}

export function fetchAiStatus() {
  return requestJson("/api/ai/status", { method: "GET" });
}

export function askAiHelper(question, moves) {
  return requestJson("/api/ai/ask", {
    method: "POST",
    body: JSON.stringify({ question, moves }),
  });
}
