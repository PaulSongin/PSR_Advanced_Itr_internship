const MIN_MOVES = 3;
const MAX_MOVES = 99;
const MAX_NAME_LENGTH = 40;

export function validateDraftMoves(moves) {
  if (!Array.isArray(moves) || moves.length < MIN_MOVES) {
    return {
      valid: false,
      normalized: [],
      error: `Add at least ${MIN_MOVES} moves.`,
    };
  }

  if (moves.length > MAX_MOVES) {
    return {
      valid: false,
      normalized: [],
      error: `At most ${MAX_MOVES} moves are allowed.`,
    };
  }

  if (moves.length % 2 === 0) {
    return {
      valid: false,
      normalized: [],
      error: `Currently ${moves.length} moves (even). Add or remove 1 move to make it odd.`,
    };
  }

  const normalized = [];
  const seen = new Set();

  for (let i = 0; i < moves.length; i += 1) {
    const trimmed = String(moves[i] ?? "").trim();
    if (!trimmed) {
      return {
        valid: false,
        normalized: [],
        error: `Move #${String(i + 1).padStart(2, "0")} cannot be empty.`,
      };
    }

    if (trimmed.length > MAX_NAME_LENGTH) {
      return {
        valid: false,
        normalized: [],
        error: `Move "${trimmed}" is longer than ${MAX_NAME_LENGTH} characters.`,
      };
    }

    const key = trimmed.toLowerCase();
    if (seen.has(key)) {
      return {
        valid: false,
        normalized: [],
        error: `Duplicate move name: "${trimmed}".`,
      };
    }

    seen.add(key);
    normalized.push(trimmed);
  }

  return { valid: true, normalized, error: null };
}
