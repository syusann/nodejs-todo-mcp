import fetch from "node-fetch";
import { parseTodoCommand } from "./parser.js";

async function sendCommand(command, payload) {
  const res = await fetch("http://localhost:3000/mcp/command", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ command, payload })
  });
  return res.json();
}

async function sendTextCommand(textCommand) {
  const payload = parseTodoCommand(textCommand);
  if (!payload) {
    console.log("無法解析指令:", textCommand);
    return;
  }
  const result = await sendCommand("updateTodo", payload);
  console.log(result);
}

async function main() {
  // 新增 Todo
  const add1 = await sendCommand("addTodo", { task: "學習 MCP Todo" });
  console.log("新增 Todo:", add1);

  const add2 = await sendCommand("addTodo", { task: "完成範例任務" });
  console.log("新增 Todo:", add2);

  // 列出 Todo
  const list = await sendCommand("listTodos");
  console.log("目前 Todo 列表:", list);

  // 用文字指令標記完成
  await sendTextCommand(`#${add1.data.id} done`);
  await sendTextCommand(`#${add2.data.id} 完成 測試更新文字`);

  // 查詢已完成 Todo
  const query = await sendCommand("queryTodos", { done: true });
  console.log("已完成 Todo:", query);
}

main();
