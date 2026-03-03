import { join, resolve } from "path";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";

// Define the Todo type
export interface Todo {
  id: number;
  text: string;
  completed: boolean;
  createdAt: string;
}

// ===== DATABASE CONFIGURATION =====
const DB_LOCATION = join(process.cwd(), "data");
// ==================================

// Ensure the data directory exists
const dataDir = resolve(DB_LOCATION);
console.error(`Database directory: ${dataDir}`);

if (!existsSync(dataDir)) {
  console.error(`Creating database directory...`);
  mkdirSync(dataDir, { recursive: true });
}

// Initialize the database
const dbPath = join(dataDir, "todos.json");
console.error(`Database file: ${dbPath}`);

// Simple in-memory database with JSON persistence
let todos: Todo[] = [];

// Load from file if exists
if (existsSync(dbPath)) {
  try {
    const data = readFileSync(dbPath, "utf-8");
    todos = JSON.parse(data);
    console.error(`Loaded ${todos.length} todos from database`);
  } catch (error) {
    console.error(`Error loading database: ${error}`);
    todos = [];
  }
}

// Save to file
function saveDatabase() {
  try {
    writeFileSync(dbPath, JSON.stringify(todos, null, 2));
  } catch (error) {
    console.error(`Error saving database: ${error}`);
  }
}

// Database operations
export const dbOperations = {
  // Add a new todo
  addTodo: (text: string): Todo => {
    const id = todos.length > 0 ? Math.max(...todos.map(t => t.id)) + 1 : 1;
    const createdAt = new Date().toISOString();
    const todo: Todo = {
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
  getTodos: (): Todo[] => {
    return [...todos].sort((a, b) => b.id - a.id);
  },

  // Remove a todo by id
  removeTodo: (id: number): boolean => {
    const index = todos.findIndex(t => t.id === id);
    if (index !== -1) {
      todos.splice(index, 1);
      saveDatabase();
      return true;
    }
    return false;
  },

  // Get a todo by id
  getTodoById: (id: number): Todo | undefined => {
    return todos.find(t => t.id === id);
  },
};