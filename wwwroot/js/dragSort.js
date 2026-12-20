export function enableDragSort(listEl, onReorder) {
  if (!listEl) return;

  let dragFromIndex = null;
  let handlePressed = false;

  const clearTargets = () => {
    listEl.querySelectorAll(".is-drop-target").forEach((el) => {
      el.classList.remove("is-drop-target");
    });
  };

  listEl.querySelectorAll("[data-drag-row]").forEach((row) => {
    const index = Number(row.getAttribute("data-drag-index"));
    const handle = row.querySelector("[data-drag-handle]");

    handle?.addEventListener("pointerdown", () => {
      handlePressed = true;
    });

    row.addEventListener("pointerup", () => {
      handlePressed = false;
    });

    row.addEventListener("dragstart", (event) => {
      if (!handlePressed || document.activeElement?.tagName === "INPUT") {
        event.preventDefault();
        return;
      }

      dragFromIndex = index;
      row.classList.add("is-dragging");
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(index));
      }
    });

    row.addEventListener("dragend", () => {
      dragFromIndex = null;
      handlePressed = false;
      row.classList.remove("is-dragging");
      clearTargets();
    });

    row.addEventListener("dragover", (event) => {
      if (dragFromIndex === null) return;
      event.preventDefault();
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = "move";
      }
      clearTargets();
      if (dragFromIndex !== index) {
        row.classList.add("is-drop-target");
      }
    });

    row.addEventListener("drop", (event) => {
      event.preventDefault();
      const from = dragFromIndex;
      dragFromIndex = null;
      handlePressed = false;
      clearTargets();
      if (from !== null && from !== index) {
        onReorder(from, index);
      }
    });
  });
}
