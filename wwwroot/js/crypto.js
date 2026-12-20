export function hexToBytes(hex) {
  const cleaned = String(hex ?? "").trim();
  if (!cleaned) {
    throw new Error("Key cannot be empty.");
  }
  if (cleaned.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(cleaned)) {
    throw new Error("Key must be valid even-length hex.");
  }

  const bytes = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(cleaned.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

export async function computeHmacSha256Hex(secretKeyHex, message) {
  const keyBytes = hexToBytes(secretKeyHex);
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const msgBytes = new TextEncoder().encode(String(message ?? ""));
  const signature = await crypto.subtle.sign("HMAC", cryptoKey, msgBytes);
  const out = new Uint8Array(signature);

  let hex = "";
  for (let i = 0; i < out.length; i += 1) {
    hex += out[i].toString(16).padStart(2, "0");
  }
  return hex;
}
