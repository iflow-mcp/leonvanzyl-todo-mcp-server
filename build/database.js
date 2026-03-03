"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dbOperations = void 0;
const path_1 = require("path");
const fs_1 = require("fs");
// ===== DATABASE CONFIGURATION =====
const DB_LOCATION = (0, path_1.join)(process.cwd(), "data");
// ==================================
// Ensure the data directory exists
const dataDir = (0, path_1.resolve)(DB_LOCATION);
console.error(`Database directory: ${dataDir}`);
if (!(0, fs_1.existsSync)(dataDir)) {
    console.error(`Creating database directory...`);
    (0, fs_1.mkdirSync)(dataDir, { recursive: true });
}
// Initialize the database
const dbPath = (0, path_1.join)(dataDir, "todos.json");
console.error(`Database file: ${dbPath}`);
// Simple in-memory database with JSON persistence
let todos = [];
// Load from file if exists
if ((0, fs_1.existsSync)(dbPath)) {
    try {
        const data = (0, fs_1.readFileSync)(dbPath, "utf-8");
        todos = JSON.parse(data);
        console.error(`Loaded ${todos.length} todos from database`);
    }
    catch (error) {
        console.error(`Error loading database: ${error}`);
        todos = [];
    }
}
// Save to file
function saveDatabase() {
    try {
        (0, fs_1.writeFileSync)(dbPath, JSON.stringify(todos, null, 2));
    }
    catch (error) {
        console.error(`Error saving database: ${error}`);
    }
}
// Database operations
exports.dbOperations = {
    // Add a new todo
    addTodo: (text) => {
        const id = todos.length > 0 ? Math.max(...todos.map(t => t.id)) + 1 : 1;
        const createdAt = new Date().toISOString();
        const todo = {
            id,
            text,
            completed: false,
            createdAt,
        };
        todos.push(todo);
        saveDatabase();
        return todo;
    },
    // Get all todos
    getTodos: () => {
        return [...todos].sort((a, b) => b.id - a.id);
    },
    // Remove a todo by id
    removeTodo: (id) => {
        const index = todos.findIndex(t => t.id === id);
        if (index !== -1) {
            todos.splice(index, 1);
            saveDatabase();
            return true;
        }
        return false;
    },
    // Get a todo by id
    getTodoById: (id) => {
        return todos.find(t => t.id === id);
    },
};
