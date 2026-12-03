const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { createAttempt, restoreAttempt, createAttemptStorageKey, calculateResult, formatTime } = require("./exam-core.js");

test("creates a clean attempt with one answer slot per question", () => {
  const attempt = createAttempt(3, 7200);
  assert.deepEqual(attempt.answers, [null, null, null]);
  assert.deepEqual(attempt.flagged, [false, false, false]);
  assert.equal(attempt.timeLeft, 7200);
  assert.equal(attempt.completed, false);
});

test("restores valid answers, flags, navigation and remaining time", () => {
  const restored = restoreAttempt(JSON.stringify({version:1,answers:[2,null,1],flagged:[false,true,false],currentQuestion:2,timeLeft:3599}),3,7200);
  assert.deepEqual(restored.answers,[2,null,1]);
  assert.deepEqual(restored.flagged,[false,true,false]);
  assert.equal(restored.currentQuestion,2);
  assert.equal(restored.timeLeft,3599);
});

test("rejects corrupt or mismatched saved state safely", () => {
  assert.deepEqual(restoreAttempt("{broken",2,60),createAttempt(2,60));
  assert.deepEqual(restoreAttempt({version:1,answers:[0],flagged:[false]},2,60),createAttempt(2,60));
  assert.deepEqual(restoreAttempt({version:1,answers:[0,9],flagged:[true,"yes"],currentQuestion:99,timeLeft:999},2,60),{
    version:1,answers:[0,null],flagged:[true,false],currentQuestion:0,timeLeft:60,completed:false
  });
});

test("does not resume a completed attempt", () => {
  assert.deepEqual(restoreAttempt({version:1,answers:[1],flagged:[false],completed:true},1,60),createAttempt(1,60));
});

test("calculates correct, wrong, unanswered and weighted score", () => {
  const result = calculateResult([{answer:0},{answer:1},{answer:2},{answer:3}],[0,0,null,3],2.5);
  assert.deepEqual(result,{correct:2,wrong:1,unanswered:1,total:5,percent:50,questionCount:4,pointsPerQuestion:2.5});
});

test("formats timer boundaries without negative values", () => {
  assert.equal(formatTime(7200),"02:00:00");
  assert.equal(formatTime(61),"00:01:01");
  assert.equal(formatTime(-5),"00:00:00");
});

test("uses separate session keys for different candidates without exposing their IDs", () => {
  const first = createAttemptStorageKey("21/7654321EF");
  const second = createAttemptStorageKey("21/1234567AB");
  assert.notEqual(first, second);
  assert.ok(first.startsWith("jamb-cbt-active-attempt:"));
  assert.ok(!first.includes("7654321"));
});

test("preserves half-point practice scores", () => {
  const result = calculateResult([{ answer: 0 }], [0], 2.5);
  assert.equal(result.total, 2.5);
});

test("score report includes an accessible performance feedback element", () => {
  const html = fs.readFileSync("index.html", "utf8");
  assert.match(html, /id="result-message"/);
  assert.match(html, /aria-live="polite"/);
});
