(function () {
  const board = document.querySelector("#board");
  const addColumnForm = document.querySelector("#addColumnForm");
  const columnTitleInput = document.querySelector("#columnTitleInput");
  const searchInput = document.querySelector("#searchInput");
  const editDialog = document.querySelector("#editDialog");
  const editCardForm = document.querySelector("#editCardForm");
  const closeEditDialog = document.querySelector("#closeEditDialog");
  const importBoardInput = document.querySelector("#importBoardInput");
  const exportBoardBtn = document.querySelector("#exportBoardBtn");
  const resetBoardBtn = document.querySelector("#resetBoardBtn");

  function rerender() {
    window.KanbanRender.render();
  }

  function getCardContext(target) {
    const card = target.closest(".card");
    const column = target.closest(".column");
    if (!card || !column) {
      return null;
    }

    return {
      cardId: card.dataset.cardId,
      columnId: column.dataset.columnId,
    };
  }

  function openEditDialog(columnId, cardId) {
    const card = window.KanbanState.findCard(columnId, cardId);
    if (!card) {
      return;
    }

    document.querySelector("#editColumnId").value = columnId;
    document.querySelector("#editCardId").value = cardId;
    document.querySelector("#editText").value = card.text;
    document.querySelector("#editLabel").value = card.label;
    document.querySelector("#editDue").value = card.due || "";
    document.querySelector("#editAssignee").value = card.assignee || "";
    editDialog.showModal();
  }

  function handleBoardSubmit(event) {
    const form = event.target.closest(".add-card-form");
    if (!form) {
      return;
    }

    event.preventDefault();
    const column = form.closest(".column");
    const textInput = form.querySelector(".card-text-input");
    const labelInput = form.querySelector(".card-label-input");
    const dueInput = form.querySelector(".card-due-input");

    window.KanbanState.addCard(column.dataset.columnId, {
      text: textInput.value,
      label: labelInput.value,
      due: dueInput.value,
    });

    form.reset();
    rerender();
  }

  function handleBoardClick(event) {
    const deleteCardButton = event.target.closest(".delete-card");
    const editCardButton = event.target.closest(".edit-card");
    const deleteColumnButton = event.target.closest(".delete-column");

    if (deleteCardButton) {
      const context = getCardContext(deleteCardButton);
      window.KanbanState.deleteCard(context.columnId, context.cardId);
      rerender();
      return;
    }

    if (editCardButton) {
      const context = getCardContext(editCardButton);
      openEditDialog(context.columnId, context.cardId);
      return;
    }

    if (deleteColumnButton) {
      const columnId = deleteColumnButton.dataset.columnId;
      const deleted = window.KanbanState.deleteColumn(columnId);
      if (!deleted) {
        alert("Keep at least one column on the board.");
      }
      rerender();
    }
  }

  function handleBoardDoubleClick(event) {
    const context = getCardContext(event.target);
    if (context) {
      openEditDialog(context.columnId, context.cardId);
    }
  }

  function handleBoardChange(event) {
    const select = event.target.closest('[data-action="move-card-mobile"]');
    if (!select || select.value === select.dataset.sourceColumnId) {
      return;
    }

    window.KanbanState.moveCard(select.dataset.sourceColumnId, select.dataset.cardId, select.value);
    rerender();
  }

  function bindBoardEvents() {
    board.addEventListener("submit", handleBoardSubmit);
    board.addEventListener("click", handleBoardClick);
    board.addEventListener("dblclick", handleBoardDoubleClick);
    board.addEventListener("change", handleBoardChange);
  }

  function bindToolbarEvents() {
    addColumnForm.addEventListener("submit", (event) => {
      event.preventDefault();
      window.KanbanState.addColumn(columnTitleInput.value);
      addColumnForm.reset();
      rerender();
    });

    searchInput.addEventListener("input", () => {
      window.KanbanRender.setSearch(searchInput.value);
    });
  }

  function bindDialogEvents() {
    closeEditDialog.addEventListener("click", () => {
      editDialog.close();
    });

    editCardForm.addEventListener("submit", (event) => {
      event.preventDefault();

      window.KanbanState.updateCard(document.querySelector("#editColumnId").value, document.querySelector("#editCardId").value, {
        text: document.querySelector("#editText").value,
        label: document.querySelector("#editLabel").value,
        due: document.querySelector("#editDue").value,
        assignee: document.querySelector("#editAssignee").value,
      });

      editDialog.close();
      rerender();
    });
  }

  function bindImportExportEvents() {
    exportBoardBtn.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(window.KanbanState.getState(), null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "kanban-board.json";
      link.click();
      URL.revokeObjectURL(url);
    });

    importBoardInput.addEventListener("change", async () => {
      const file = importBoardInput.files[0];
      if (!file) {
        return;
      }

      try {
        const imported = JSON.parse(await file.text());
        window.KanbanState.setState(imported);
        rerender();
      } catch (error) {
        alert(`Could not import board: ${error.message}`);
      } finally {
        importBoardInput.value = "";
      }
    });

    resetBoardBtn.addEventListener("click", () => {
      if (confirm("Reset this board to the starter data?")) {
        window.KanbanState.resetState();
        rerender();
      }
    });
  }

  function bindEvents() {
    bindBoardEvents();
    bindToolbarEvents();
    bindDialogEvents();
    bindImportExportEvents();
  }

  window.KanbanEvents = {
    bindEvents,
  };
})();
