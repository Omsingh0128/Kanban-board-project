(function () {
  let dragData = null;

  function getCardAfterPointer(cardList, pointerY) {
    const cards = [...cardList.querySelectorAll(".card:not(.dragging):not(.hidden)")];

    return cards.reduce(
      (closest, card) => {
        const box = card.getBoundingClientRect();
        const offset = pointerY - box.top - box.height / 2;

        if (offset < 0 && offset > closest.offset) {
          return { offset, card };
        }

        return closest;
      },
      { offset: Number.NEGATIVE_INFINITY, card: null }
    ).card;
  }

  function getDropIndex(cardList, afterCard) {
    const orderedCards = [...cardList.querySelectorAll(".card:not(.dragging):not(.hidden)")];
    if (!afterCard) {
      return orderedCards.length;
    }

    return orderedCards.findIndex((card) => card.dataset.cardId === afterCard.dataset.cardId);
  }

  function handleDragStart(event) {
    const card = event.target.closest(".card");
    if (!card) {
      return;
    }

    dragData = {
      cardId: card.dataset.cardId,
      sourceColumnId: card.dataset.columnId,
    };
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", JSON.stringify(dragData));
    card.classList.add("dragging");
  }

  function handleDragEnd(event) {
    const card = event.target.closest(".card");
    if (card) {
      card.classList.remove("dragging");
    }

    document.querySelectorAll(".column.drag-over").forEach((column) => column.classList.remove("drag-over"));
    dragData = null;
  }

  function handleDragOver(event) {
    const cardList = event.target.closest(".cards");
    if (!cardList) {
      return;
    }

    event.preventDefault();
    const afterCard = getCardAfterPointer(cardList, event.clientY);
    const draggingCard = document.querySelector(".card.dragging");

    if (!draggingCard) {
      return;
    }

    if (!afterCard) {
      cardList.append(draggingCard);
    } else {
      cardList.insertBefore(draggingCard, afterCard);
    }
  }

  function handleDragEnter(event) {
    const column = event.target.closest(".column");
    if (column) {
      column.classList.add("drag-over");
    }
  }

  function handleDragLeave(event) {
    const column = event.target.closest(".column");
    if (column && !column.contains(event.relatedTarget)) {
      column.classList.remove("drag-over");
    }
  }

  function handleDrop(event) {
    const cardList = event.target.closest(".cards");
    if (!cardList) {
      return;
    }

    event.preventDefault();
    const column = cardList.closest(".column");
    const transferData = event.dataTransfer.getData("text/plain");
    const payload = transferData ? JSON.parse(transferData) : dragData;
    const afterCard = getCardAfterPointer(cardList, event.clientY);
    const targetIndex = getDropIndex(cardList, afterCard);

    window.KanbanState.moveCard(payload.sourceColumnId, payload.cardId, column.dataset.columnId, targetIndex);
    window.KanbanRender.render();
  }

  function bindDragAndDrop(board) {
    board.addEventListener("dragstart", handleDragStart);
    board.addEventListener("dragend", handleDragEnd);
    board.addEventListener("dragover", handleDragOver);
    board.addEventListener("dragenter", handleDragEnter);
    board.addEventListener("dragleave", handleDragLeave);
    board.addEventListener("drop", handleDrop);
  }

  window.KanbanDragDrop = {
    bindDragAndDrop,
  };
})();
