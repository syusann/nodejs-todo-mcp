import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TODO_FILE = path.join(__dirname, "..", "todos.json");

// 產生唯一 ID
function generateId(todos) {
  if (todos.length === 0) return 1;
  return Math.max(...todos.map(t => t.id)) + 1;
}

export async function ensureTodoFile() {
  const exists = await fs.pathExists(TODO_FILE);
  if (!exists) {
    await fs.writeJson(TODO_FILE, []);
  }
}

export async function getTodos() {
  await ensureTodoFile();
  return await fs.readJson(TODO_FILE);
}

// 新增 Todo，自動加唯一 id
export async function addTodo(task) {
  const todos = await getTodos();
  const id = generateId(todos);
  todos.push({ id, task, done: false });
  await fs.writeJson(TODO_FILE, todos, { spaces: 2 });
  return id;
}

// 查詢 Todo，可依 keyword、done 或 id 過濾
export async function queryTodos(filter = {}) {
  const todos = await getTodos();
  return todos.filter(todo => {
    let matches = true;
    if (filter.keyword) matches = matches && todo.task.includes(filter.keyword);
    if (filter.done !== undefined) matches = matches && todo.done === filter.done;
    if (filter.id !== undefined) matches = matches && todo.id === filter.id;
    return matches;
  });
}

// 更新 Todo 狀態或文字
export async function updateTodo(id, updates = {}) {
  const todos = await getTodos();
  const todo = todos.find(t => t.id === id);
  if (!todo) throw new Error(`Todo #${id} 不存在`);
  Object.assign(todo, updates);
  await fs.writeJson(TODO_FILE, todos, { spaces: 2 });
  return todo;
}

// MCP metadata
export const MCP_COMMANDS = {
  listTodos: {
    description: "列出所有 Todo",
    payload: "無"
  },
  addTodo: {
    description: "新增一個 Todo",
    payload: { task: "string, Todo 文字內容" }
  },
  queryTodos: {
    description: "查詢 Todo，可過濾 keyword、done 或 id",
    payload: {
      keyword: "string, 可選, Todo 文字關鍵字",
      done: "boolean, 可選, 是否完成",
      id: "number, 可選, Todo ID"
    }
  },
  updateTodo: {
    description: "更新 Todo，可標記完成或修改文字",
    payload: {
      id: "number, 必須, Todo ID",
      done: "boolean, 可選, 是否完成",
      task: "string, 可選, 修改 Todo 文字"
    }
  }
};
