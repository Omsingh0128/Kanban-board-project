# Kanban Task Board

Project 6 capstone: a Trello-style Kanban board built with pure HTML, CSS, and JavaScript.

## Features

- Three starter columns with card counts
- Add and delete columns
- Add, edit, delete, drag, drop, and reorder cards
- localStorage persistence on every state change
- Mobile fallback with per-card column move controls
- Labels, due dates, assignees, search, export, and import
- Responsive layouts for mobile, tablet, and desktop

## Run

Open `index.html` in a browser. No API, package install, or build step is required.

## Structure

- `js/state.js`: board data, CRUD actions, persistence
- `js/render.js`: DOM rendering from state
- `js/dragdrop.js`: HTML Drag and Drop behavior
- `js/events.js`: UI event handling
- `js/main.js`: app startup
