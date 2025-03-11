import {
  McpServer,
  ResourceTemplate,
} from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { dbOperations, Todo } from "./database";

// Create an MCP server
const server = new McpServer({
  name: "TODO",
  version: "1.0.0",
});

// Add a tool
server.tool("add-todo", { text: z.string() }, async ({ text }) => {
  const todo = dbOperations.addTodo(text);
  return {
    content: [
      {
        type: "text",
        text: `"${text}" was successfully added to your To Do list with ID: ${todo.id}`,
      },
    ],
  };
});

server.tool("get-todos", {}, async () => {
  const todos = dbOperations.getTodos();

  if (todos.length === 0) {
    return {
      content: [
        {
          type: "text",
          text: "You have no To Do items yet. Use add-todo to create one!",
        },
      ],
    };
  }

  const todoList = todos
    .map(
      (todo) =>
        `${todo.id}: ${todo.text}${todo.completed ? " (completed)" : ""}`
    )
    .join("\n");

  return {
    content: [
      {
        type: "text",
        text: `You have ${todos.length} To Do item(s):\n${todoList}`,
      },
    ],
  };
});

server.tool("remove-todo", { id: z.number() }, async ({ id }) => {
  const todo = dbOperations.getTodoById(id);

  if (!todo) {
    return {
      content: [
        {
          type: "text",
          text: `Error: No To Do item found with ID ${id}`,
        },
      ],
    };
  }

  dbOperations.removeTodo(id);

  return {
    content: [
      {
        type: "text",
        text: `To Do item "${todo.text}" (ID: ${id}) was successfully removed from your list`,
      },
    ],
  };
});

// Start receiving messages on stdin and sending messages on stdout
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("To Do MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});
