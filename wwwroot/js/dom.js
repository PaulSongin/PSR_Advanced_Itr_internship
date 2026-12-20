export function byId(id) {
  return document.getElementById(id);
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function copyText(text, label = "Value") {
  try {
    await navigator.clipboard.writeText(text);
    showToast(`${label} copied!`, "success");
  } catch {
    showToast(`Could not copy ${label.toLowerCase()}.`, "warning");
  }
}

export function showToast(message, type = "info") {
  const root = byId("toast-root");
  if (!root) return;

  const toneClass = {
    success: "alert-success",
    warning: "alert-warning",
    error: "alert-error",
    info: "alert-info",
  }[type] ?? "alert-info";

  const alert = document.createElement("div");
  alert.className = `alert ${toneClass} py-2.5 text-sm shadow-lg`;
  alert.textContent = message;
  root.appendChild(alert);

  window.setTimeout(() => alert.remove(), 2600);
}
