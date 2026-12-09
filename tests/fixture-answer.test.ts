import { test } from "node:test";
import assert from "node:assert/strict";
import { getProvider } from "../lib/llm";

test("fixture answer quotes a sentence only once when chunks overlap", async () => {
  const shared = "Passwords must be changed every 90 days by each employee.";
  const answer = await getProvider("fixture").answer("How often must passwords be changed?", [
    { n: 1, label: "a.md", text: shared },
    { n: 2, label: "a.md", text: `${shared}\nEmployees can reset passwords from the login page.` },
    { n: 3, label: "a.md", text: shared },
  ]);
  assert.equal(answer.split(shared).length - 1, 1, answer);
  assert.match(answer, /\[1\]/);
  assert.match(answer, /reset passwords/);
});
