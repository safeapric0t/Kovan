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
const { advance, respond, modelArgs } = require("./engine.cjs");
const { failureText } = require("./engine.cjs");
test("Authentication failures do not store verification URLs", () => {
  const detail = failureText(
    "Eligibility check failed: Verify your account https://accounts.google.com/v3/signin/continue?plt=example",
  );
  assert.match(detail, /Google hesabı/);
  assert.doesNotMatch(detail, /plt|example|https/);
  assert.doesNotMatch(
    failureText("Failure https://example.org/oauth?token=secret"),
    /secret/,
  );
  assert.match(failureText("Authentication required"), /CLI oturumu/);
});
test("Blocked and malformed results cannot advance a job", () => {
  const j = sample();
  j.steps[1].result = "BLOCKED: access";
  assert.throws(() => advance(j));
  assert.equal(j.index, 1);
  j.index = 0;
  j.steps[0].result = "malformed";
  assert.throws(() => advance(j));
  assert.equal(j.index, 0);
});
test("Manual approval pauses between steps", () => {
  const j = sample();
  j.manual = true;
  j.steps[1].result = "ok";
  j.steps.push({ id: "a2", result: "ok" });
  advance(j);
  assert.equal(j.status, "approval");
  advance(j);
  assert.equal(j.status, "done");
});
test("Model selection is a single validated argument", () => {
  assert.deepEqual(modelArgs("gpt-test"), ["--model", "gpt-test"]);
  assert.deepEqual(modelArgs(""), []);
  assert.throws(() => modelArgs("--other-option"));
});
function sample() {
  return {
    team: defaults,
    index: 1,
    steps: [{}, { id: "a1", result: "KOVAN_TO a2 İnceler misin?" }],
  };
}
test("A request waits for approval and returns the report to its sender", () => {
  const j = sample();
  advance(j);
  assert.equal(j.status, "request");
  respond(j, true);
  assert.equal(j.status, "approval");
  assert.deepEqual(
    j.steps.slice(2).map((s) => s.id),
    ["a2", "a1"],
  );
  j.steps[2].result = "Kontrol edildi";
  advance(j);
  const p = prompt(j, j.team, "");
  for (const token of ["Kontrol edildi", "Nova", "agy", "Atlas", "codex"])
    assert.ok(p.includes(token));
});
test("Rejection, unknown agents and handoff limit cannot trigger extra steps", () => {
  const j = sample();
  advance(j);
  respond(j, false);
  assert.equal(j.status, "done");
  for (const id of ["a1", "a99"]) {
    const x = sample();
    x.steps[1].result = "KOVAN_TO " + id + " Test";
    advance(x);
    assert.equal(x.status, "done");
  }
  const max = sample();
  max.requests = 4;
  advance(max);
  assert.equal(max.status, "done");
});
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
