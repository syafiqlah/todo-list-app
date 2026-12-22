# To-Do List App

A lightweight, zero-dependency **To-Do List** web application built with vanilla **HTML**, **CSS**, and **JavaScript**. Designed for simplicity, speed, and automatic client-side persistence.

## Features

- **Add Tasks**: Quickly add new tasks with the input field and **Add Task** button (or press `Enter`). Includes inline validation for empty input.
- **Complete & Delete**: Check off tasks as completed with a custom checkbox and remove individual items with the delete button.
- **Filter Tabs**: Switch seamlessly between **All**, **Active**, and **Completed** views, each displaying a live task count.
- **Clear Completed**: Remove all finished tasks in one click when completed items exist.
- **Automatic Persistence**: Tasks are automatically saved to and loaded from browser `localStorage`.
- **Responsive & Accessible**: Adapts cleanly from desktop to mobile screens, uses semantic HTML, keyboard navigation, ARIA roles/labels, and respects `prefers-reduced-motion`.
- **Zero Dependencies**: No frameworks, build tools, or external packages required.

## Project Structure

```text
todo-list-app/
├── index.html   # Semantic HTML markup
├── style.css    # Responsive styles and design tokens
├── script.js    # Task state, filtering, and localStorage logic
└── README.md    # Project documentation
```

## How to Use

1. **Clone the repository:**
   ```bash
   git clone https://github.com/syafiqlah/todo-list-app.git
   cd todo-list-app
   ```
2. **Open the app:**
   - Double-click `index.html` to open it directly in any modern web browser, **or**
   - Serve it locally with any static server, for example:
     ```bash
     python3 -m http.server 8000
     ```
     Then visit `http://localhost:8000`.
3. **Manage your tasks:**
   - Type a task into the input box and click **Add Task** (or press `Enter`).
   - Click a task's checkbox to mark it as completed or active again.
   - Use the **All**, **Active**, and **Completed** tabs to filter your list.
   - Click the trash icon to delete a task, or **Clear completed** to remove finished tasks at once.

## Storage

All tasks are stored locally in your browser under the `localStorage` key `todo_list_app_tasks_v1`. No data is sent to any server.
