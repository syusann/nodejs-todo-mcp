/**
 * 將文字指令解析成 MCP payload
 * 支援：
 *   #123 done
 *   #123 完成
 *   #123 undone / #123 未完成
 *   #123 done 新任務文字  → 可同時修改 task
 *   #123 新任務文字       → 只修改文字
 */
export function parseTodoCommand(text) {
  const match = text.match(/#(\d+)\s*(.*)/);
  if (!match) return null;

  const id = parseInt(match[1], 10);
  let remainder = match[2]?.trim() || "";

  let done;
  let task;

  const doneMatch = remainder.match(/^(done|完成|true)/i);
  const undoneMatch = remainder.match(/^(undone|未完成|false)/i);

  if (doneMatch) {
    done = true;
    task = remainder.replace(doneMatch[0], "").trim() || undefined;
  } else if (undoneMatch) {
    done = false;
    task = remainder.replace(undoneMatch[0], "").trim() || undefined;
  } else {
    task = remainder || undefined;
  }

  return { id, done, task };
}
