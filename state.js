(function () {
  const STORAGE_KEY = "project-6-kanban-board";

  let boardState = loadState();

  function generateId(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function getDefaultState() {
    return {
      columns: [
        {
          id: "col-todo",
          title: "To Do",
          cards: [
            {
              id: "card-wireframes",
              text: "Plan board layout and state shape",
              label: "Design",
              due: "",
              assignee: "Om",
            },
            {
              id: "card-storage",
              text: "Persist board changes in localStorage",
              label: "Build",
              due: "",
              assignee: "Team",
            },
          ],
        },
        {
          id: "col-progress",
          title: "In Progress",
          cards: [
            {
              id: "card-drag",
              text: "Implement drag and drop reordering",
              label: "Build",
              due: "",
              assignee: "You",
            },
          ],
        },
        {
          id: "col-done",
          title: "Done",
          cards: [
            {
              id: "card-brief",
              text: "Read project requirements and outline architecture",
              label: "Review",
              due: "",
              assignee: "You",
            },
          ],
        },
      ],
    };
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        return getDefaultState();
      }

      const parsed = JSON.parse(saved);
      if (!parsed || !Array.isArray(parsed.columns)) {
        return getDefaultState();
      }

      return parsed;
    } catch (error) {
      console.warn("Could not load saved board.", error);
      return getDefaultState();
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(boardState));
  }

  function getState() {
    return boardState;
  }

  function setState(nextState) {
    if (!nextState || !Array.isArray(nextState.columns)) {
      throw new Error("Imported board must include a columns array.");
    }

    boardState = nextState;
    saveState();
  }

  function resetState() {
    boardState = getDefaultState();
    saveState();
  }

  function findColumn(columnId) {
    return boardState.columns.find((column) => column.id === columnId);
  }

  function findCard(columnId, cardId) {
    const column = findColumn(columnId);
    if (!column) {
      return null;
    }

    return column.cards.find((card) => card.id === cardId) || null;
  }

  function addColumn(title) {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      return;
    }

    boardState.columns.push({
      id: generateId("col"),
      title: cleanTitle,
      cards: [],
    });
    saveState();
  }

  function deleteColumn(columnId) {
    if (boardState.columns.length <= 1) {
      return false;
    }

    boardState.columns = boardState.columns.filter((column) => column.id !== columnId);
    saveState();
    return true;
  }

  function addCard(columnId, card) {
    const column = findColumn(columnId);
    const cleanText = card.text.trim();
    if (!column || !cleanText) {
      return;
    }

    column.cards.push({
      id: generateId("card"),
      text: cleanText,
      label: card.label || "Build",
      due: card.due || "",
      assignee: card.assignee || "Unassigned",
    });
    saveState();
  }

  function updateCard(columnId, cardId, updates) {
    const card = findCard(columnId, cardId);
    if (!card) {
      return;
    }

    Object.assign(card, {
      text: updates.text.trim(),
      label: updates.label,
      due: updates.due,
      assignee: updates.assignee.trim() || "Unassigned",
    });
    saveState();
  }

  function deleteCard(columnId, cardId) {
    const column = findColumn(columnId);
    if (!column) {
      return;
    }

    column.cards = column.cards.filter((card) => card.id !== cardId);
    saveState();
  }

  function moveCard(sourceColumnId, cardId, targetColumnId, targetIndex) {
    const sourceColumn = findColumn(sourceColumnId);
    const targetColumn = findColumn(targetColumnId);
    if (!sourceColumn || !targetColumn) {
      return;
    }

    const sourceIndex = sourceColumn.cards.findIndex((card) => card.id === cardId);
    if (sourceIndex === -1) {
      return;
    }

    const [card] = sourceColumn.cards.splice(sourceIndex, 1);
    let safeIndex = Number.isInteger(targetIndex) ? targetIndex : targetColumn.cards.length;

    if (sourceColumnId === targetColumnId && sourceIndex < safeIndex) {
      safeIndex -= 1;
    }

    safeIndex = Math.max(0, Math.min(safeIndex, targetColumn.cards.length));
    targetColumn.cards.splice(safeIndex, 0, card);
    saveState();
  }

  window.KanbanState = {
    addCard,
    addColumn,
    deleteCard,
    deleteColumn,
    findCard,
    getState,
    moveCard,
    resetState,
    setState,
    updateCard,
  };
})();
