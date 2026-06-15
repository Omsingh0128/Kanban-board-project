(function () {
  window.addEventListener("DOMContentLoaded", () => {
    const board = document.querySelector("#board");

    window.KanbanRender.render();
    window.KanbanEvents.bindEvents();
    window.KanbanDragDrop.bindDragAndDrop(board);
  });
})();
