(function () {
  const board = document.querySelector("#board");
  const columnTemplate = document.querySelector("#columnTemplate");
  const cardTemplate = document.querySelector("#cardTemplate");

  let currentSearch = "";

  function formatDate(value) {
    if (!value) {
      return "";
    }

    const date = new Date(`${value}T00:00:00`);
    return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
  }

  function isOverdue(value) {
    if (!value) {
      return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(`${value}T00:00:00`) < today;
  }

  function matchesSearch(card) {
    const query = currentSearch.trim().toLowerCase();
    if (!query) {
      return true;
    }

    return [card.text, card.label, card.assignee, card.due].some((value) => String(value || "").toLowerCase().includes(query));
  }

  function createMoveSelect(column, card, allColumns) {
    const wrapper = document.createElement("label");
    const hiddenText = document.createElement("span");
    const select = document.createElement("select");

    hiddenText.className = "visually-hidden";
    hiddenText.textContent = "Move card to column";
    select.dataset.action = "move-card-mobile";
    select.dataset.cardId = card.id;
    select.dataset.sourceColumnId = column.id;

    allColumns.forEach((targetColumn) => {
      const option = document.createElement("option");
      option.value = targetColumn.id;
      option.textContent = targetColumn.id === column.id ? `Move to: ${targetColumn.title}` : targetColumn.title;
      option.selected = targetColumn.id === column.id;
      select.append(option);
    });

    wrapper.append(hiddenText, select);
    return wrapper;
  }

  function createCard(card, column, allColumns) {
    const node = cardTemplate.content.firstElementChild.cloneNode(true);
    const due = node.querySelector(".card-due");
    const dot = node.querySelector(".label-dot");

    node.dataset.cardId = card.id;
    node.dataset.columnId = column.id;
    node.classList.toggle("hidden", !matchesSearch(card));
    node.querySelector(".card-label").textContent = card.label;
    node.querySelector(".card-text").textContent = card.text;
    node.querySelector(".card-assignee").textContent = card.assignee || "Unassigned";
    due.textContent = formatDate(card.due);
    due.dateTime = card.due || "";
    due.classList.toggle("overdue", isOverdue(card.due));
    dot.dataset.label = card.label;
    node.querySelector(".mobile-move").append(createMoveSelect(column, card, allColumns));

    return node;
  }

  function createColumn(column, allColumns) {
    const node = columnTemplate.content.firstElementChild.cloneNode(true);
    const cardList = node.querySelector(".cards");

    node.dataset.columnId = column.id;
    node.querySelector(".column-title").textContent = column.title;
    node.querySelector(".column-count").textContent = `${column.cards.length} ${column.cards.length === 1 ? "card" : "cards"}`;
    node.querySelector(".delete-column").dataset.columnId = column.id;

    column.cards.forEach((card) => {
      cardList.append(createCard(card, column, allColumns));
    });

    return node;
  }

  function render() {
    const state = window.KanbanState.getState();
    board.replaceChildren();
    state.columns.forEach((column) => {
      board.append(createColumn(column, state.columns));
    });
  }

  function setSearch(query) {
    currentSearch = query;
    render();
  }

  window.KanbanRender = {
    render,
    setSearch,
  };
})();
