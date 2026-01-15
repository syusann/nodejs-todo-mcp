import express from "express";
import { getTodos, addTodo, queryTodos, updateTodo, MCP_COMMANDS } from "./handlers/todoHandler.js";

const app = express();
app.use(express.json());
const PORT = 3000;

// MCP command endpoint
app.post("/mcp/command", async (req, res) => {
  const { command, payload } = req.body;

  try {
    switch (command) {
      case "listTodos":
        res.json({ success: true, data: await getTodos(), info: MCP_COMMANDS.listTodos.description });
        break;

      case "addTodo":
        if (!payload?.task) {
          res.status(400).json({ success: false, error: "Missing task" });
          return;
        }
        const id = await addTodo(payload.task);
        res.json({ success: true, data: { id }, info: MCP_COMMANDS.addTodo.description });
        break;

      case "queryTodos":
        const results = await queryTodos(payload || {});
        res.json({ success: true, data: results, info: MCP_COMMANDS.queryTodos.description });
        break;

      case "updateTodo":
        if (!payload?.id) {
          res.status(400).json({ success: false, error: "Missing Todo id" });
          return;
        }
        const updated = await updateTodo(payload.id, { done: payload.done, task: payload.task });
        res.json({ success: true, data: updated, info: MCP_COMMANDS.updateTodo.description });
        break;

      default:
        res.status(400).json({ success: false, error: "Unknown command" });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// MCP help endpoint
app.get("/mcp/help", (req, res) => {
  res.json(MCP_COMMANDS);
});

app.listen(PORT, () => {
  console.log(`MCP Todo server running on http://localhost:${PORT}`);
});
