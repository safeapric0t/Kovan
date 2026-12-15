const test = require("node:test");
const assert = require("node:assert/strict");
const {
  plan,
  defaults,
  event,
  prompt,
  flags,
  resolveCLI,
} = require("./engine.cjs");
const read = (o) => event(JSON.stringify(o));
test("Manager cannot invent agents or pass executable fields", () => {
  const rows = [{ id: "a1", task: "Test" }];
  assert.deepEqual(
    plan(JSON.stringify([{ ...rows[0], cmd: "abc" }]), defaults),
    rows,
  );
  for (const input of [
    [],
    [{ id: "a0", task: "a" }],
    [{ id: "a49", task: "a" }],
    Array(11).fill(rows[0]),
    null,
  ])
    assert.throws(() => plan(JSON.stringify(input), defaults));
});
test("Context includes notes and earlier reports", () => {
  assert.match(
    prompt(
      {
        index: 2,
        steps: [{}, { id: "a1", result: "proof" }, { id: "a2", task: "test" }],
      },
      defaults,
      "memory",
    ),
    /memory[\s\S]+proof/,
  );
});
test("Antigravity reports response and failure", () => {
  assert.equal(
    read({ event: "result", result: { status: "SUCCESS", response: "ok" } })
      .final,
    "ok",
  );
  assert.equal(
    read({ event: "result", result: { status: "ERROR" } }).fail,
    true,
  );
  assert.equal(
    read({
      event: "step_update",
      step_update: { step_type: "tool", tool_name: "run_command" },
    }).action,
    "run_command",
  );
});
test("Codex events", () => {
  assert.equal(
    read({
      type: "item.completed",
      item: { type: "agent_message", text: "hi" },
    }).answer,
    "hi",
  );
  assert.equal(read({ type: "turn.failed" }).fail, true);
});
test("Claude events", () => {
  assert.equal(read({ type: "result", result: "ok" }).final, "ok");
  assert.equal(
    read({
      type: "assistant",
      message: { content: [{ type: "tool_use", name: "Read" }] },
    }).action,
    "Read",
  );
});
test("Fixed executable list and permission defaults", () => {
  assert.equal(resolveCLI("other"), undefined);
  for (const n of ["claude", "agy", "codex"])
    assert.doesNotMatch(flags(n, false).join(" "), /dangerously/);
});
