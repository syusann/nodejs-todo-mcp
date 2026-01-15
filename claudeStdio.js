import readline from "node:readline";
import { getTodos, addTodo, updateTodo, queryTodos } from "./handlers/todoHandler.js";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false
});

function sendResponse(id, result) {
  console.log(JSON.stringify({
    jsonrpc: "2.0",
    id: id || 0,
    result
  }));
}

function sendError(id, code, message) {
  console.log(JSON.stringify({
    jsonrpc: "2.0",
    id: id || 0,
    error: { code, message }
  }));
}

rl.on("line", async (line) => {
  if (!line.trim()) return;
  
  let req;
  try {
    req = JSON.parse(line);
  } catch (err) {
    sendError(null, -32700, "Parse error");
    return;
  }

  const { id, method, params } = req;

  if (req.jsonrpc !== "2.0" || !method) {
    sendError(id, -32600, "Invalid Request");
    return;
  }

  try {
    switch (method) {
      case "initialize":
        sendResponse(id, {
          protocolVersion: "2024-11-05",
          capabilities: {
            tools: {}
          },
          serverInfo: {
            name: "todo-mcp",
            version: "1.0.0"
          }
        });
        break;

      case "notifications/initialized":
        // No response needed for notification
        break;

      case "tools/list":
        sendResponse(id, {
          tools: [
            {
              name: "list_todos",
              description: "List all todos",
              inputSchema: {
                type: "object",
                properties: {},
                required: []
              }
            },
            {
              name: "add_todo",
              description: "Add a new todo",
              inputSchema: {
                type: "object",
                properties: {
                  task: { type: "string", description: "The todo task" }
                },
                required: ["task"]
              }
            },
            {
              name: "update_todo",
              description: "Update a todo",
              inputSchema: {
                type: "object",
                properties: {
                  id: { type: "number", description: "Todo ID" },
                  done: { type: "boolean", description: "Mark as done/undone" },
                  task: { type: "string", description: "Update task text" }
                },
                required: ["id"]
              }
            },
            {
              name: "query_todos",
              description: "Query todos with filters",
              inputSchema: {
                type: "object",
                properties: {
                  keyword: { type: "string", description: "Filter by keyword" },
                  done: { type: "boolean", description: "Filter by completion status" },
                  id: { type: "number", description: "Filter by ID" }
                },
                required: []
              }
            }
          ]
        });
        break;

      case "tools/call":
        const { name, arguments: args } = params;
        let result;
        
        switch (name) {
          case "list_todos":
            result = await getTodos();
            break;
          case "add_todo":
            if (!args || !args.task) {
              throw new Error("Missing required parameter: task");
            }
            const todoId = await addTodo(args.task);
            result = { id: todoId, message: "Todo added successfully" };
            break;
          case "update_todo":
            if (!args || args.id === undefined) {
              throw new Error("Missing required parameter: id");
            }
            result = await updateTodo(args.id, { done: args.done, task: args.task });
            break;
          case "query_todos":
            result = await queryTodos(args || {});
            break;
          default:
            throw new Error(`Unknown tool: ${name}`);
        }
        
        sendResponse(id, {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2)
            }
          ]
        });
        break;

      default:
        sendError(id, -32601, `Method not found: ${method}`);
    }
  } catch (error) {
    sendError(id, -32603, error.message);
  }
});

rl.on("close", () => {
  process.exit(0);
});

process.on("SIGINT", () => {
  process.exit(0);
});

process.on("SIGTERM", () => {
  process.exit(0);
});